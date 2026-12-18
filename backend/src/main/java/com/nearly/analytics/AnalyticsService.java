package com.nearly.analytics;

import com.nearly.business.BusinessRepository;
import com.nearly.business.BusinessStatus;
import com.nearly.business.VerificationStatus;
import com.nearly.common.HashUtil;
import com.nearly.location.LocationUtils;
import com.nearly.offer.OfferDocument;
import com.nearly.offer.OfferRepository;
import com.nearly.offer.OfferStatus;
import com.nearly.realtime.NearlyWebSocketHandler;
import com.nearly.subscription.PlanCode;
import com.nearly.subscription.SubscriptionRepository;
import com.nearly.subscription.SubscriptionStatus;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import com.nearly.video.VideoModerationStatus;
import com.nearly.video.VideoRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class AnalyticsService {
    private final AnalyticsEventRepository eventRepository;
    private final OfferRepository offerRepository;
    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final VideoRepository videoRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final NearlyWebSocketHandler webSocketHandler;

    public AnalyticsService(
            AnalyticsEventRepository eventRepository,
            OfferRepository offerRepository,
            UserRepository userRepository,
            BusinessRepository businessRepository,
            VideoRepository videoRepository,
            SubscriptionRepository subscriptionRepository,
            NearlyWebSocketHandler webSocketHandler
    ) {
        this.eventRepository = eventRepository;
        this.offerRepository = offerRepository;
        this.userRepository = userRepository;
        this.businessRepository = businessRepository;
        this.videoRepository = videoRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.webSocketHandler = webSocketHandler;
    }

    public void recordEvent(
            AnalyticsEventType type,
            String businessId,
            String branchId,
            String campaignId,
            String actorId,
            Double lat,
            Double lng
    ) {
        if (businessId == null || businessId.isBlank()) return;
        AnalyticsEventDocument doc = new AnalyticsEventDocument();
        doc.setEventType(type);
        doc.setBusinessId(businessId);
        doc.setBranchId(branchId);
        doc.setCampaignId(campaignId);
        doc.setPseudonymousActorId(actorId != null ? HashUtil.sha256Hex(actorId) : "anon");
        doc.setCoarseGeoCell(LocationUtils.toCoarseGeoCell(lat, lng));
        doc.setOccurredAt(Instant.now());
        eventRepository.save(doc);

        if (type == AnalyticsEventType.OFFER_REDEMPTION || type == AnalyticsEventType.VIDEO_VIEW) {
            webSocketHandler.publishEvent(
                    "analytics.summary.updated",
                    businessId,
                    campaignId != null ? campaignId : businessId,
                    Map.of("eventType", type.name()),
                    true
            );
        }
    }

    public AnalyticsDtos.MerchantAnalyticsSummary getMerchantSummary(
            String businessId,
            LocalDate from,
            LocalDate to,
            String branchId
    ) {
        LocalDate effectiveTo = to != null ? to : LocalDate.now(ZoneOffset.UTC);
        LocalDate effectiveFrom = from != null ? from : effectiveTo.minusDays(6);

        Instant start = effectiveFrom.atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant end = effectiveTo.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();

        List<AnalyticsEventDocument> events = eventRepository
                .findByBusinessIdAndOccurredAtBetween(businessId, start, end)
                .stream()
                .filter(e -> branchId == null || branchId.isBlank() || branchId.equals(e.getBranchId()))
                .toList();

        long videoViews = 0;
        long profileVisits = 0;
        long navigationIntents = 0;
        long verifiedRedemptions = 0;
        long saves = 0;

        Map<String, long[]> dailyBuckets = new LinkedHashMap<>();
        long days = Math.min(31, ChronoUnit.DAYS.between(effectiveFrom, effectiveTo) + 1);
        for (int i = 0; i < days; i++) {
            dailyBuckets.put(effectiveFrom.plusDays(i).toString(), new long[3]);
        }

        Map<String, long[]> offerBuckets = new HashMap<>();

        for (AnalyticsEventDocument ev : events) {
            String dayKey = LocalDate.ofInstant(ev.getOccurredAt(), ZoneOffset.UTC).toString();
            long[] dayArr = dailyBuckets.get(dayKey);
            long[] offArr = ev.getCampaignId() != null
                    ? offerBuckets.computeIfAbsent(ev.getCampaignId(), k -> new long[3])
                    : null;

            switch (ev.getEventType()) {
                case VIDEO_VIEW -> {
                    videoViews++;
                    if (dayArr != null) dayArr[0]++;
                    if (offArr != null) offArr[0]++;
                }
                case BUSINESS_PROFILE_VISIT, BUSINESS_VIEW -> profileVisits++;
                case DIRECTIONS_REQUEST -> {
                    navigationIntents++;
                    if (dayArr != null) dayArr[1]++;
                    if (offArr != null) offArr[1]++;
                }
                case OFFER_REDEMPTION -> {
                    verifiedRedemptions++;
                    if (dayArr != null) dayArr[2]++;
                    if (offArr != null) offArr[2]++;
                }
                case SAVED_BUSINESS, SAVED_OFFER -> saves++;
                default -> {}
            }
        }

        List<AnalyticsDtos.DailyPoint> series = dailyBuckets.entrySet().stream()
                .map(entry -> new AnalyticsDtos.DailyPoint(
                        entry.getKey(),
                        entry.getValue()[0],
                        entry.getValue()[1],
                        entry.getValue()[2]
                ))
                .toList();

        List<OfferDocument> bizOffers = offerRepository.findByBusinessId(businessId);
        List<AnalyticsDtos.CampaignPerformance> campaignPerformance = bizOffers.stream()
                .map(offer -> {
                    long[] counts = offerBuckets.getOrDefault(offer.getId(), new long[3]);
                    return new AnalyticsDtos.CampaignPerformance(
                            offer.getId(),
                            offer.getTitle(),
                            offer.getStatus(),
                            counts[0],
                            counts[1],
                            Math.max(counts[2], offer.getRedeemedCount())
                    );
                })
                .toList();

        return new AnalyticsDtos.MerchantAnalyticsSummary(
                businessId,
                effectiveFrom.toString(),
                effectiveTo.toString(),
                new AnalyticsDtos.Totals(videoViews, profileVisits, navigationIntents, verifiedRedemptions, saves),
                series,
                campaignPerformance
        );
    }

    public AnalyticsDtos.AdminPlatformAnalytics getAdminPlatformAnalytics() {
        long totalUsers = userRepository.count();
        long activeCustomers = userRepository.countByRoleAndStatus(UserRole.CUSTOMER, UserStatus.ACTIVE);
        long registeredMerchants = userRepository.countByRole(UserRole.MERCHANT_OWNER);
        long approvedBusinesses = businessRepository.countByVerificationStatus(VerificationStatus.VERIFIED);
        long activeOffers = offerRepository.countByStatusAndEndAtAfter(OfferStatus.PUBLISHED, Instant.now());
        long publishedVideos = videoRepository.countByModerationStatus(VideoModerationStatus.READY);

        Map<String, Long> planDistribution = new LinkedHashMap<>();
        for (PlanCode code : PlanCode.values()) {
            planDistribution.put(code.name(),
                    subscriptionRepository.countByPlanCodeAndStatus(code, SubscriptionStatus.ACTIVE));
        }

        long activeBusinesses = businessRepository.findByStatusAndVerificationStatus(
                BusinessStatus.ACTIVE, VerificationStatus.VERIFIED).size();

        return new AnalyticsDtos.AdminPlatformAnalytics(
                totalUsers,
                activeCustomers,
                registeredMerchants,
                approvedBusinesses,
                activeBusinesses,
                activeOffers,
                publishedVideos,
                planDistribution
        );
    }
}
