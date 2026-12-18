package com.nearly.discovery;

import com.nearly.analytics.AnalyticsEventType;
import com.nearly.analytics.AnalyticsService;
import com.nearly.business.*;
import com.nearly.category.CategoryDocument;
import com.nearly.category.CategoryRepository;
import com.nearly.common.PaginatedResponse;
import com.nearly.exception.ApiException;
import com.nearly.location.LocationUtils;
import com.nearly.offer.OfferDocument;
import com.nearly.offer.OfferRepository;
import com.nearly.offer.OfferStatus;
import com.nearly.subscription.PlanCode;
import com.nearly.subscription.SubscriptionDocument;
import com.nearly.subscription.SubscriptionRepository;
import com.nearly.video.VideoDocument;
import com.nearly.video.VideoModerationStatus;
import com.nearly.video.VideoRepository;
import org.springframework.data.geo.GeoResult;
import org.springframework.data.geo.GeoResults;
import org.springframework.data.geo.Metrics;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.NearQuery;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class DiscoveryService {
    private static final int PAGE_SIZE = 20;

    private final BusinessRepository businessRepository;
    private final BranchRepository branchRepository;
    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;
    private final VideoRepository videoRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final CategoryRepository categoryRepository;
    private final MongoTemplate mongoTemplate;
    private final AnalyticsService analyticsService;

    public DiscoveryService(
            BusinessRepository businessRepository,
            BranchRepository branchRepository,
            ProductRepository productRepository,
            OfferRepository offerRepository,
            VideoRepository videoRepository,
            SubscriptionRepository subscriptionRepository,
            CategoryRepository categoryRepository,
            MongoTemplate mongoTemplate,
            AnalyticsService analyticsService
    ) {
        this.businessRepository = businessRepository;
        this.branchRepository = branchRepository;
        this.productRepository = productRepository;
        this.offerRepository = offerRepository;
        this.videoRepository = videoRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.categoryRepository = categoryRepository;
        this.mongoTemplate = mongoTemplate;
        this.analyticsService = analyticsService;
    }

    public DiscoveryDtos.NearbyDiscoveryResponse getNearby(
            Double lat,
            Double lng,
            String area,
            String category,
            Integer requestedRadiusMeters,
            int page
    ) {
        LocationUtils.validateCoordinates(lat, lng);
        int safePage = Math.max(1, page);
        double maxSearchKm = (requestedRadiusMeters != null && requestedRadiusMeters > 0)
                ? Math.min(25.0, requestedRadiusMeters / 1000.0)
                : 5.0;

        Map<String, Integer> branchDistances = new HashMap<>();
        List<BranchDocument> candidateBranches;

        if (lat != null && lng != null) {
            NearQuery nearQuery = NearQuery.near(lng, lat, Metrics.KILOMETERS)
                    .maxDistance(maxSearchKm)
                    .spherical(true)
                    .query(new Query(Criteria.where("status").is("ACTIVE")));
            GeoResults<BranchDocument> geoResults = mongoTemplate.geoNear(nearQuery, BranchDocument.class);
            candidateBranches = new ArrayList<>();
            for (GeoResult<BranchDocument> result : geoResults) {
                BranchDocument br = result.getContent();
                int distMeters = (int) Math.round(result.getDistance().getValue() * 1000.0);
                branchDistances.put(br.getId(), distMeters);
                candidateBranches.add(br);
            }
        } else {
            candidateBranches = branchRepository.findAll().stream()
                    .filter(br -> "ACTIVE".equals(br.getStatus()))
                    .toList();
        }

        List<BusinessDocument> activeBusinesses = businessRepository
                .findByStatusAndVerificationStatus(BusinessStatus.ACTIVE, VerificationStatus.VERIFIED);
        Map<String, BusinessDocument> businessMap = new HashMap<>();
        for (BusinessDocument biz : activeBusinesses) {
            if (category == null || category.isBlank() || biz.getCategories().contains(category)) {
                businessMap.put(biz.getId(), biz);
            }
        }

        Map<String, SubscriptionDocument> subMap = new HashMap<>();
        List<String> candidateBizIds = candidateBranches.stream()
                .map(BranchDocument::getBusinessId)
                .distinct()
                .toList();
        if (!candidateBizIds.isEmpty()) {
            subscriptionRepository.findByBusinessIdIn(candidateBizIds)
                    .forEach(s -> subMap.put(s.getBusinessId(), s));
        }

        Map<String, BranchDocument> branchById = new HashMap<>();
        Map<String, List<BranchDocument>> branchesByBiz = new HashMap<>();
        for (BranchDocument br : candidateBranches) {
            BusinessDocument biz = businessMap.get(br.getBusinessId());
            if (biz == null) continue;

            // Server-side subscription & plan radius eligibility enforcement
            SubscriptionDocument sub = subMap.get(biz.getId());
            if (sub != null && !sub.getStatus().allowsDiscoveryEligibility()) {
                continue;
            }
            Integer dist = branchDistances.get(br.getId());
            if (dist != null && sub != null && sub.getConfigurationSnapshot() != null) {
                int planRadius = sub.getConfigurationSnapshot().maxRadiusMeters();
                if (sub.getPlanCode() != PlanCode.PLATINUM && dist > planRadius) {
                    continue;
                }
            }
            branchById.put(br.getId(), br);
            branchesByBiz.computeIfAbsent(biz.getId(), k -> new ArrayList<>()).add(br);
        }

        Instant now = Instant.now();
        List<OfferDocument> activeOffers = offerRepository.findByStatusAndEndAtAfter(OfferStatus.PUBLISHED, now);

        List<DiscoveryDtos.OfferItemDto> matchedOffers = new ArrayList<>();
        for (OfferDocument offer : activeOffers) {
            if (offer.getStartAt() != null && offer.getStartAt().isAfter(now)) continue;
            BusinessDocument biz = businessMap.get(offer.getBusinessId());
            if (biz == null) continue;
            if (category != null && !category.isBlank() && !category.equalsIgnoreCase(offer.getCategory())) {
                continue;
            }
            BranchDocument branch = branchById.get(offer.getBranchId());
            if (branch == null) {
                List<BranchDocument> bizBranches = branchesByBiz.get(biz.getId());
                if (bizBranches == null || bizBranches.isEmpty()) continue;
                branch = bizBranches.get(0);
            }
            Integer dist = branchDistances.get(branch.getId());
            matchedOffers.add(DiscoveryMapper.toOfferDto(offer, biz, branch, dist));
        }

        // Fair ranking: proximity + trending/freshness without letting sponsored dominate unconditionally
        matchedOffers.sort(Comparator
                .comparing((DiscoveryDtos.OfferItemDto o) -> o.distanceMeters() != null ? o.distanceMeters() : 1000)
                .thenComparing(DiscoveryDtos.OfferItemDto::isTrending, Comparator.reverseOrder()));

        int fromIdx = Math.min(matchedOffers.size(), (safePage - 1) * PAGE_SIZE);
        int toIdx = Math.min(matchedOffers.size(), fromIdx + PAGE_SIZE);
        List<DiscoveryDtos.OfferItemDto> pageOffers = matchedOffers.subList(fromIdx, toIdx);

        List<DiscoveryDtos.BusinessDetailDto> popularBusinesses = activeBusinesses.stream()
                .filter(b -> branchesByBiz.containsKey(b.getId()))
                .filter(b -> category == null || category.isBlank() || b.getCategories().contains(category))
                .sorted(Comparator.comparingDouble(BusinessDocument::getRating).reversed())
                .limit(12)
                .map(b -> buildBusinessSummaryDto(b, branchesByBiz.get(b.getId()), branchDistances, activeOffers))
                .toList();

        List<VideoDocument> readyVideos = (category != null && !category.isBlank())
                ? videoRepository.findByModerationStatusAndCategoryOrderByPublishedAtDesc(VideoModerationStatus.READY, category)
                : videoRepository.findByModerationStatusOrderByPublishedAtDesc(VideoModerationStatus.READY);

        Map<String, OfferDocument> offerById = new HashMap<>();
        activeOffers.forEach(o -> offerById.put(o.getId(), o));

        List<DiscoveryDtos.VideoItemDto> videoDtos = readyVideos.stream()
                .filter(v -> businessMap.containsKey(v.getBusinessId()))
                .limit(8)
                .map(v -> {
                    BusinessDocument biz = businessMap.get(v.getBusinessId());
                    BranchDocument br = branchById.get(v.getBranchId());
                    Integer dist = br != null ? branchDistances.get(br.getId()) : null;
                    return DiscoveryMapper.toVideoDto(v, biz, br, offerById.get(v.getLinkedOfferId()), dist);
                })
                .toList();

        return new DiscoveryDtos.NearbyDiscoveryResponse(
                pageOffers,
                popularBusinesses,
                videoDtos,
                safePage,
                toIdx < matchedOffers.size(),
                area != null && !area.isBlank() ? area : "Nearby"
        );
    }

    public DiscoveryDtos.SearchResponse search(
            String q,
            String area,
            String category,
            Double minDiscount,
            Boolean openNow,
            Boolean expiringSoon
    ) {
        String needle = q != null ? q.trim().toLowerCase() : "";
        Instant now = Instant.now();
        Instant soonCutoff = now.plus(48, ChronoUnit.HOURS);

        List<BusinessDocument> activeBusinesses = businessRepository
                .findByStatusAndVerificationStatus(BusinessStatus.ACTIVE, VerificationStatus.VERIFIED);
        Map<String, BusinessDocument> bizMap = new HashMap<>();
        activeBusinesses.forEach(b -> bizMap.put(b.getId(), b));

        Map<String, List<BranchDocument>> branchesByBiz = new HashMap<>();
        branchRepository.findAll().forEach(br ->
                branchesByBiz.computeIfAbsent(br.getBusinessId(), k -> new ArrayList<>()).add(br));

        List<OfferDocument> activeOffers = offerRepository.findByStatusAndEndAtAfter(OfferStatus.PUBLISHED, now);

        List<DiscoveryDtos.OfferItemDto> matchedOffers = activeOffers.stream()
                .filter(o -> bizMap.containsKey(o.getBusinessId()))
                .filter(o -> category == null || category.isBlank() || category.equalsIgnoreCase(o.getCategory()))
                .filter(o -> minDiscount == null || o.getDiscountValue() >= minDiscount)
                .filter(o -> !Boolean.TRUE.equals(expiringSoon) || o.getEndAt().isBefore(soonCutoff))
                .filter(o -> {
                    if (needle.isEmpty()) return true;
                    BusinessDocument biz = bizMap.get(o.getBusinessId());
                    return o.getTitle().toLowerCase().contains(needle)
                            || o.getDescription().toLowerCase().contains(needle)
                            || o.getCategory().toLowerCase().contains(needle)
                            || (biz != null && biz.getName().toLowerCase().contains(needle));
                })
                .map(o -> {
                    BusinessDocument biz = bizMap.get(o.getBusinessId());
                    List<BranchDocument> brs = branchesByBiz.getOrDefault(o.getBusinessId(), List.of());
                    BranchDocument br = brs.stream().filter(b -> b.getId().equals(o.getBranchId())).findFirst()
                            .orElse(brs.isEmpty() ? null : brs.get(0));
                    return DiscoveryMapper.toOfferDto(o, biz, br, null);
                })
                .toList();

        List<DiscoveryDtos.BusinessDetailDto> matchedBusinesses = activeBusinesses.stream()
                .filter(b -> category == null || category.isBlank() || b.getCategories().contains(category))
                .filter(b -> {
                    List<BranchDocument> brs = branchesByBiz.getOrDefault(b.getId(), List.of());
                    if (Boolean.TRUE.equals(openNow) && brs.stream().noneMatch(BranchDocument::isOpenNow)) {
                        return false;
                    }
                    if (area != null && !area.isBlank() && !needle.isEmpty()) {
                        // Allow area filter in addition to keyword search
                        return b.getName().toLowerCase().contains(needle)
                                || b.getDescription().toLowerCase().contains(needle);
                    }
                    return needle.isEmpty()
                            || b.getName().toLowerCase().contains(needle)
                            || b.getDescription().toLowerCase().contains(needle)
                            || b.getCategories().stream().anyMatch(c -> c.toLowerCase().contains(needle));
                })
                .map(b -> buildBusinessSummaryDto(b, branchesByBiz.getOrDefault(b.getId(), List.of()), Map.of(), activeOffers))
                .toList();

        return new DiscoveryDtos.SearchResponse(matchedOffers, matchedBusinesses);
    }

    public DiscoveryDtos.BusinessDetailDto getBusinessDetail(String businessId, String actorId) {
        BusinessDocument biz = businessRepository.findById(businessId)
                .orElseThrow(() -> ApiException.notFound("Business not found."));
        List<BranchDocument> branches = branchRepository.findByBusinessId(businessId);
        List<ProductDocument> products = productRepository.findByBusinessId(businessId);
        List<OfferDocument> offers = offerRepository.findByBusinessId(businessId);
        List<VideoDocument> videos = videoRepository.findByBusinessId(businessId);

        Map<String, BranchDocument> branchMap = new HashMap<>();
        branches.forEach(b -> branchMap.put(b.getId(), b));
        Map<String, OfferDocument> offerMap = new HashMap<>();
        offers.forEach(o -> offerMap.put(o.getId(), o));

        analyticsService.recordEvent(
                AnalyticsEventType.BUSINESS_PROFILE_VISIT, businessId, null, null, actorId, null, null);

        return DiscoveryMapper.toBusinessDto(
                biz,
                branches.stream().map(b -> DiscoveryMapper.toBranchDto(b, null)).toList(),
                products.stream().map(DiscoveryMapper::toProductDto).toList(),
                offers.stream().map(o -> DiscoveryMapper.toOfferDto(o, biz, branchMap.get(o.getBranchId()), null)).toList(),
                videos.stream().map(v -> DiscoveryMapper.toVideoDto(v, biz, branchMap.get(v.getBranchId()), offerMap.get(v.getLinkedOfferId()), null)).toList()
        );
    }

    public DiscoveryDtos.BranchSummaryDto getBranch(String branchId, String actorId) {
        BranchDocument branch = branchRepository.findById(branchId)
                .orElseThrow(() -> ApiException.notFound("Branch not found."));
        analyticsService.recordEvent(
                AnalyticsEventType.DIRECTIONS_REQUEST, branch.getBusinessId(), branch.getId(), null, actorId, null, null);
        return DiscoveryMapper.toBranchDto(branch, null);
    }

    public DiscoveryDtos.OfferItemDto getOffer(String offerId, String actorId) {
        OfferDocument offer = offerRepository.findById(offerId)
                .orElseThrow(() -> ApiException.notFound("Offer not found."));
        if (offer.getStatus() == OfferStatus.PUBLISHED && offer.getEndAt() != null && !offer.getEndAt().isAfter(Instant.now())) {
            offer.setStatus(OfferStatus.EXPIRED);
        }
        BusinessDocument biz = businessRepository.findById(offer.getBusinessId()).orElse(null);
        BranchDocument branch = offer.getBranchId() != null
                ? branchRepository.findById(offer.getBranchId()).orElse(null) : null;

        analyticsService.recordEvent(
                AnalyticsEventType.OFFER_VIEW, offer.getBusinessId(), offer.getBranchId(), offer.getId(), actorId, null, null);

        return DiscoveryMapper.toOfferDto(offer, biz, branch, null);
    }

    public PaginatedResponse<DiscoveryDtos.VideoItemDto> getVideosFeed(String category, int page) {
        List<VideoDocument> all = (category != null && !category.isBlank())
                ? videoRepository.findByModerationStatusAndCategoryOrderByPublishedAtDesc(VideoModerationStatus.READY, category)
                : videoRepository.findByModerationStatusOrderByPublishedAtDesc(VideoModerationStatus.READY);

        int safePage = Math.max(1, page);
        int from = Math.min(all.size(), (safePage - 1) * PAGE_SIZE);
        int to = Math.min(all.size(), from + PAGE_SIZE);
        List<VideoDocument> pageSlice = all.subList(from, to);

        List<String> bizIds = pageSlice.stream().map(VideoDocument::getBusinessId).filter(Objects::nonNull).distinct().toList();
        List<String> branchIds = pageSlice.stream().map(VideoDocument::getBranchId).filter(Objects::nonNull).distinct().toList();
        List<String> offerIds = pageSlice.stream().map(VideoDocument::getLinkedOfferId).filter(Objects::nonNull).distinct().toList();

        Map<String, BusinessDocument> bizMap = new HashMap<>();
        if (!bizIds.isEmpty()) businessRepository.findAllById(bizIds).forEach(b -> bizMap.put(b.getId(), b));
        Map<String, BranchDocument> branchMap = new HashMap<>();
        if (!branchIds.isEmpty()) branchRepository.findAllById(branchIds).forEach(b -> branchMap.put(b.getId(), b));
        Map<String, OfferDocument> offerMap = new HashMap<>();
        if (!offerIds.isEmpty()) offerRepository.findAllById(offerIds).forEach(o -> offerMap.put(o.getId(), o));

        List<DiscoveryDtos.VideoItemDto> items = pageSlice.stream()
                .map(v -> DiscoveryMapper.toVideoDto(
                        v,
                        bizMap.get(v.getBusinessId()),
                        branchMap.get(v.getBranchId()),
                        offerMap.get(v.getLinkedOfferId()),
                        null))
                .toList();

        return new PaginatedResponse<>(items, safePage, all.size(), to < all.size());
    }

    public List<CategoryDocument> getCategories() {
        return categoryRepository.findByActiveTrueOrderBySortOrderAsc();
    }

    private DiscoveryDtos.BusinessDetailDto buildBusinessSummaryDto(
            BusinessDocument biz,
            List<BranchDocument> branches,
            Map<String, Integer> branchDistances,
            List<OfferDocument> activeOffers
    ) {
        BranchDocument firstBr = branches != null && !branches.isEmpty() ? branches.get(0) : null;
        List<DiscoveryDtos.BranchSummaryDto> brDtos = (branches != null ? branches : List.<BranchDocument>of())
                .stream()
                .map(b -> DiscoveryMapper.toBranchDto(b, branchDistances.get(b.getId())))
                .toList();
        List<DiscoveryDtos.OfferItemDto> bizOffers = activeOffers.stream()
                .filter(o -> biz.getId().equals(o.getBusinessId()))
                .map(o -> DiscoveryMapper.toOfferDto(o, biz, firstBr, firstBr != null ? branchDistances.get(firstBr.getId()) : null))
                .toList();
        return DiscoveryMapper.toBusinessDto(biz, brDtos, List.of(), bizOffers, List.of());
    }
}
