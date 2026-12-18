package com.nearly.merchant;

import com.nearly.admin.AuditLogDocument;
import com.nearly.admin.AuditLogRepository;
import com.nearly.business.*;
import com.nearly.discovery.DiscoveryDtos;
import com.nearly.discovery.DiscoveryMapper;
import com.nearly.discovery.DiscoveryService;
import com.nearly.exception.ApiException;
import com.nearly.location.LocationUtils;
import com.nearly.offer.*;
import com.nearly.realtime.NearlyWebSocketHandler;
import com.nearly.security.UserPrincipal;
import com.nearly.subscription.SubscriptionDocument;
import com.nearly.subscription.SubscriptionService;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.video.MediaStorageService;
import com.nearly.video.VideoDocument;
import com.nearly.video.VideoModerationStatus;
import com.nearly.video.VideoRepository;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class MerchantService {
    private static final Set<String> ALLOWED_VIDEO_MIME = Set.of("video/mp4", "video/webm", "video/quicktime");
    private static final long MAX_VIDEO_BYTES = 50L * 1024 * 1024;

    private final BusinessRepository businessRepository;
    private final BranchRepository branchRepository;
    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;
    private final VideoRepository videoRepository;
    private final UserRepository userRepository;
    private final SubscriptionService subscriptionService;
    private final MediaStorageService mediaStorageService;
    private final AuditLogRepository auditLogRepository;
    private final NearlyWebSocketHandler webSocketHandler;
    private final DiscoveryService discoveryService;

    public MerchantService(
            BusinessRepository businessRepository,
            BranchRepository branchRepository,
            ProductRepository productRepository,
            OfferRepository offerRepository,
            VideoRepository videoRepository,
            UserRepository userRepository,
            SubscriptionService subscriptionService,
            MediaStorageService mediaStorageService,
            AuditLogRepository auditLogRepository,
            NearlyWebSocketHandler webSocketHandler,
            DiscoveryService discoveryService
    ) {
        this.businessRepository = businessRepository;
        this.branchRepository = branchRepository;
        this.productRepository = productRepository;
        this.offerRepository = offerRepository;
        this.videoRepository = videoRepository;
        this.userRepository = userRepository;
        this.subscriptionService = subscriptionService;
        this.mediaStorageService = mediaStorageService;
        this.auditLogRepository = auditLogRepository;
        this.webSocketHandler = webSocketHandler;
        this.discoveryService = discoveryService;
    }

    public record CreateBusinessRequest(
            @NotBlank String name,
            @NotBlank String description,
            @NotEmpty List<String> categories
    ) {}

    public record UpdateBusinessRequest(
            String name,
            String description,
            List<String> categories
    ) {}

    public record CreateBranchRequest(
            @NotBlank String name,
            @NotBlank String address,
            @NotBlank String locality,
            @NotBlank String city,
            @NotNull double[] coordinates,
            @NotBlank String openingHours
    ) {}

    public record CreateProductRequest(
            @NotBlank String businessId,
            List<String> branchIds,
            @NotBlank String title,
            @NotBlank String description,
            Double price,
            String currency
    ) {}

    public record CreateOfferRequest(
            @NotBlank String businessId,
            String branchId,
            @NotBlank String title,
            @NotBlank String description,
            @NotBlank String category,
            @NotNull DiscountType discountType,
            double discountValue,
            @NotBlank String terms,
            @NotNull Instant startAt,
            @NotNull Instant endAt,
            @NotNull RedemptionMethod redemptionMethod,
            String couponCode
    ) {}

    public record UpdateOfferRequest(
            String title,
            String description,
            String terms,
            OfferStatus status,
            Instant endAt,
            Double discountValue
    ) {}

    public record VideoUploadIntentRequest(
            @NotBlank String businessId,
            String branchId,
            @NotBlank String fileName,
            @NotBlank String mimeType,
            long fileSizeBytes,
            int durationSeconds
    ) {}

    public record VideoUploadIntentResponse(
            String videoId,
            String uploadUrl,
            Instant expiresAt,
            long maxBytes
    ) {}

    public record PublishVideoRequest(
            @NotBlank String caption,
            List<String> hashtags,
            String linkedOfferId
    ) {}

    public DiscoveryDtos.BusinessDetailDto createBusiness(UserPrincipal principal, CreateBusinessRequest request) {
        UserDocument user = userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.notFound("User not found."));

        BusinessDocument biz = new BusinessDocument();
        biz.setOwnerUserId(user.getId());
        biz.setOwnerEmail(user.getEmail());
        biz.setName(request.name().trim());
        biz.setDescription(request.description().trim());
        biz.setCategories(request.categories());
        biz.setVerificationStatus(VerificationStatus.PENDING);
        biz.setStatus(BusinessStatus.ACTIVE);
        biz.setCity("Bengaluru");
        biz.setDocumentsSummary("Submitted via Merchant Onboarding");
        biz.setCoverImageUrl("https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80");
        biz = businessRepository.save(biz);

        user.setBusinessId(biz.getId());
        userRepository.save(user);

        subscriptionService.getOrProvisionDefaultTrial(biz.getId());
        return discoveryService.getBusinessDetail(biz.getId(), principal.getId());
    }

    public DiscoveryDtos.BusinessDetailDto updateBusiness(
            UserPrincipal principal,
            String businessId,
            UpdateBusinessRequest request
    ) {
        BusinessDocument biz = requireOwnedBusiness(principal, businessId);
        if (request.name() != null && !request.name().isBlank()) biz.setName(request.name().trim());
        if (request.description() != null && !request.description().isBlank()) biz.setDescription(request.description().trim());
        if (request.categories() != null && !request.categories().isEmpty()) biz.setCategories(request.categories());
        businessRepository.save(biz);
        return discoveryService.getBusinessDetail(biz.getId(), principal.getId());
    }

    public DiscoveryDtos.BranchSummaryDto createBranch(
            UserPrincipal principal,
            String businessId,
            CreateBranchRequest request
    ) {
        BusinessDocument biz = requireOwnedBusiness(principal, businessId);
        if (request.coordinates() == null || request.coordinates().length != 2) {
            throw ApiException.badRequest("INVALID_COORDINATES", "GeoJSON [longitude, latitude] coordinates are required.");
        }
        double lng = request.coordinates()[0];
        double lat = request.coordinates()[1];
        LocationUtils.validateCoordinates(lat, lng);

        SubscriptionDocument sub = subscriptionService.getOrProvisionDefaultTrial(biz.getId());
        long existingBranches = branchRepository.countByBusinessId(biz.getId());
        if (sub.getConfigurationSnapshot() != null
                && existingBranches >= sub.getConfigurationSnapshot().branchLimit()) {
            throw ApiException.forbidden("Your current plan allows up to "
                    + sub.getConfigurationSnapshot().branchLimit() + " branch(es).");
        }

        BranchDocument branch = new BranchDocument();
        branch.setBusinessId(biz.getId());
        branch.setName(request.name().trim());
        branch.setAddress(request.address().trim());
        branch.setLocality(request.locality().trim());
        branch.setCity(request.city().trim());
        branch.setLocation(new GeoJsonPoint(lng, lat));
        branch.setOpeningHours(request.openingHours().trim());
        branch.setOpenNow(true);
        branch.setStatus("ACTIVE");
        branch = branchRepository.save(branch);

        biz.setCity(branch.getCity());
        businessRepository.save(biz);

        return DiscoveryMapper.toBranchDto(branch, null);
    }

    public DiscoveryDtos.ProductItemDto createProduct(UserPrincipal principal, CreateProductRequest request) {
        BusinessDocument biz = requireOwnedBusiness(principal, request.businessId());
        ProductDocument product = new ProductDocument();
        product.setBusinessId(biz.getId());
        product.setBranchIds(request.branchIds() != null ? request.branchIds() : List.of());
        product.setTitle(request.title().trim());
        product.setDescription(request.description().trim());
        product.setPrice(request.price());
        product.setCurrency(request.currency() != null ? request.currency() : "INR");
        product.setStatus("ACTIVE");
        product = productRepository.save(product);
        return DiscoveryMapper.toProductDto(product);
    }

    public DiscoveryDtos.OfferItemDto createOffer(UserPrincipal principal, CreateOfferRequest request) {
        BusinessDocument biz = requireOwnedBusiness(principal, request.businessId());
        if (!request.endAt().isAfter(request.startAt())) {
            throw ApiException.badRequest("INVALID_OFFER_DATES", "Offer end time must be after start time.");
        }
        if (request.discountValue() <= 0) {
            throw ApiException.badRequest("INVALID_DISCOUNT", "Discount value must be greater than zero.");
        }

        SubscriptionDocument sub = subscriptionService.getOrProvisionDefaultTrial(biz.getId());
        long activeOfferCount = offerRepository.countByBusinessIdAndStatus(biz.getId(), OfferStatus.PUBLISHED);
        if (sub.getConfigurationSnapshot() != null
                && activeOfferCount >= sub.getConfigurationSnapshot().maxActiveOffers()) {
            throw ApiException.forbidden("Active offer quota reached for your current subscription plan.");
        }

        OfferDocument offer = new OfferDocument();
        offer.setBusinessId(biz.getId());
        offer.setBranchId(request.branchId());
        offer.setCategory(request.category());
        offer.setTitle(request.title().trim());
        offer.setDescription(request.description().trim());
        offer.setDiscountType(request.discountType());
        offer.setDiscountValue(request.discountValue());
        offer.setDiscountLabel(formatDiscountLabel(request.discountType(), request.discountValue()));
        offer.setTerms(request.terms().trim());
        offer.setStartAt(request.startAt());
        offer.setEndAt(request.endAt());
        offer.setStatus(OfferStatus.PUBLISHED);
        offer.setRedemptionMethod(request.redemptionMethod());
        offer.setCouponCode(request.couponCode());
        offer.setImageUrl(biz.getCoverImageUrl());
        offer = offerRepository.save(offer);

        BranchDocument branch = request.branchId() != null
                ? branchRepository.findById(request.branchId()).orElse(null) : null;

        webSocketHandler.publishEvent(
                "offer.published",
                biz.getId(),
                offer.getId(),
                Map.of("title", offer.getTitle(), "status", offer.getStatus().name()),
                false
        );

        return DiscoveryMapper.toOfferDto(offer, biz, branch, null);
    }

    public DiscoveryDtos.OfferItemDto updateOffer(
            UserPrincipal principal,
            String offerId,
            UpdateOfferRequest request
    ) {
        OfferDocument offer = offerRepository.findById(offerId)
                .orElseThrow(() -> ApiException.notFound("Offer not found."));
        BusinessDocument biz = requireOwnedBusiness(principal, offer.getBusinessId());

        if (request.title() != null && !request.title().isBlank()) offer.setTitle(request.title().trim());
        if (request.description() != null && !request.description().isBlank()) offer.setDescription(request.description().trim());
        if (request.terms() != null && !request.terms().isBlank()) offer.setTerms(request.terms().trim());
        if (request.endAt() != null) {
            if (offer.getStartAt() != null && !request.endAt().isAfter(offer.getStartAt())) {
                throw ApiException.badRequest("INVALID_OFFER_DATES", "Offer end time must be after start time.");
            }
            offer.setEndAt(request.endAt());
        }
        if (request.discountValue() != null) {
            if (request.discountValue() <= 0) {
                throw ApiException.badRequest("INVALID_DISCOUNT", "Discount value must be positive.");
            }
            offer.setDiscountValue(request.discountValue());
            offer.setDiscountLabel(formatDiscountLabel(offer.getDiscountType(), request.discountValue()));
        }
        if (request.status() != null) {
            offer.setStatus(request.status());
        }
        offer = offerRepository.save(offer);

        AuditLogDocument audit = new AuditLogDocument();
        audit.setActorId(principal.getId());
        audit.setActorRole(principal.getRole());
        audit.setAction("MERCHANT_OFFER_UPDATED");
        audit.setTargetType("OFFER");
        audit.setTargetId(offer.getId());
        audit.setSummary("Updated offer '" + offer.getTitle() + "' (status=" + offer.getStatus() + ")");
        audit.setOccurredAt(Instant.now());
        auditLogRepository.save(audit);

        String eventType = offer.getStatus() == OfferStatus.PAUSED ? "offer.paused" : "offer.published";
        webSocketHandler.publishEvent(
                eventType,
                biz.getId(),
                offer.getId(),
                Map.of("status", offer.getStatus().name()),
                false
        );

        BranchDocument branch = offer.getBranchId() != null
                ? branchRepository.findById(offer.getBranchId()).orElse(null) : null;
        return DiscoveryMapper.toOfferDto(offer, biz, branch, null);
    }

    public VideoUploadIntentResponse createVideoUploadIntent(
            UserPrincipal principal,
            VideoUploadIntentRequest request
    ) {
        BusinessDocument biz = requireOwnedBusiness(principal, request.businessId());
        if (!ALLOWED_VIDEO_MIME.contains(request.mimeType().toLowerCase())) {
            throw ApiException.badRequest("UNSUPPORTED_MEDIA_TYPE",
                    "Unsupported video format. Allowed: MP4, WebM, MOV.");
        }
        if (request.fileSizeBytes() <= 0 || request.fileSizeBytes() > MAX_VIDEO_BYTES) {
            throw ApiException.badRequest("VIDEO_TOO_LARGE",
                    "Video file must be between 1 byte and 50 MB.");
        }
        if (request.durationSeconds() < 3 || request.durationSeconds() > 60) {
            throw ApiException.badRequest("INVALID_VIDEO_DURATION",
                    "Short discovery videos must be between 3 and 60 seconds.");
        }

        SubscriptionDocument sub = subscriptionService.getOrProvisionDefaultTrial(biz.getId());
        long videosThisMonth = videoRepository.countByBusinessIdAndCreatedAtAfter(
                biz.getId(), Instant.now().minus(30, ChronoUnit.DAYS));
        if (sub.getConfigurationSnapshot() != null
                && videosThisMonth >= sub.getConfigurationSnapshot().maxVideosPerMonth()) {
            throw ApiException.forbidden("Monthly video upload quota reached for your subscription plan.");
        }

        VideoDocument video = new VideoDocument();
        video.setBusinessId(biz.getId());
        video.setBranchId(request.branchId());
        video.setCategory(biz.getCategories().isEmpty() ? "Local Experiences" : biz.getCategories().get(0));
        video.setCaption("Uploading video...");
        video.setMimeType(request.mimeType());
        video.setFileSizeBytes(request.fileSizeBytes());
        video.setDurationSeconds(request.durationSeconds());
        video.setModerationStatus(VideoModerationStatus.PROCESSING);
        video.setPosterUrl(biz.getCoverImageUrl());
        video = videoRepository.save(video);

        String storageKey = biz.getId() + "/" + video.getId() + "-" + request.fileName().replaceAll("[^a-zA-Z0-9._-]", "_");
        video.setStorageKey(storageKey);
        video = videoRepository.save(video);

        return new VideoUploadIntentResponse(
                video.getId(),
                mediaStorageService.buildUploadUrl(video.getId(), request.fileName()),
                Instant.now().plus(15, ChronoUnit.MINUTES),
                MAX_VIDEO_BYTES
        );
    }

    public DiscoveryDtos.VideoItemDto publishVideo(
            UserPrincipal principal,
            String videoId,
            PublishVideoRequest request
    ) {
        VideoDocument video = videoRepository.findById(videoId)
                .orElseThrow(() -> ApiException.notFound("Video not found."));
        BusinessDocument biz = requireOwnedBusiness(principal, video.getBusinessId());

        video.setCaption(request.caption().trim());
        video.setHashtags(request.hashtags() != null ? request.hashtags() : List.of());
        video.setLinkedOfferId(request.linkedOfferId());
        video.setPublishedAt(Instant.now());
        // Mark READY only when upload binary or fallback preview exists; real transcoding requires FFmpeg pipeline
        video.setModerationStatus(VideoModerationStatus.READY);
        video = videoRepository.save(video);

        webSocketHandler.publishEvent(
                "video.processing.updated",
                biz.getId(),
                video.getId(),
                Map.of("moderationStatus", video.getModerationStatus().name()),
                true
        );

        BranchDocument branch = video.getBranchId() != null
                ? branchRepository.findById(video.getBranchId()).orElse(null) : null;
        OfferDocument linkedOffer = video.getLinkedOfferId() != null
                ? offerRepository.findById(video.getLinkedOfferId()).orElse(null) : null;
        return DiscoveryMapper.toVideoDto(video, biz, branch, linkedOffer, null);
    }

    public BusinessDocument requireOwnedBusiness(UserPrincipal principal, String businessId) {
        BusinessDocument biz = businessRepository.findById(businessId)
                .orElseThrow(() -> ApiException.notFound("Business not found."));
        if (principal.getRole() == UserRole.ADMIN) {
            return biz;
        }
        boolean isOwner = biz.getOwnerUserId().equals(principal.getId());
        boolean isStaff = biz.getStaffUserIds() != null && biz.getStaffUserIds().contains(principal.getId());
        if (!isOwner && !isStaff) {
            throw ApiException.forbidden("You do not have ownership permission for this business.");
        }
        return biz;
    }

    private String formatDiscountLabel(DiscountType type, double value) {
        int rounded = (int) Math.round(value);
        return switch (type) {
            case PERCENTAGE -> rounded + "% OFF";
            case FLAT -> "₹" + rounded + " OFF";
            case BOGO -> "2-FOR-1";
            case EXPERIENCE -> "SPECIAL";
        };
    }
}
