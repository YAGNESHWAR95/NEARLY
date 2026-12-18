package com.nearly.customer;

import com.nearly.analytics.AnalyticsEventType;
import com.nearly.analytics.AnalyticsService;
import com.nearly.authentication.RefreshTokenDocument;
import com.nearly.authentication.RefreshTokenRepository;
import com.nearly.business.BusinessDocument;
import com.nearly.business.BusinessRepository;
import com.nearly.exception.ApiException;
import com.nearly.offer.OfferDocument;
import com.nearly.offer.OfferRepository;
import com.nearly.offer.OfferStatus;
import com.nearly.saved.SavedItemDocument;
import com.nearly.saved.SavedItemRepository;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import com.nearly.video.VideoDocument;
import com.nearly.video.VideoRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Service
public class CustomerService {
    private final UserRepository userRepository;
    private final SavedItemRepository savedItemRepository;
    private final OfferRepository offerRepository;
    private final BusinessRepository businessRepository;
    private final VideoRepository videoRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AnalyticsService analyticsService;

    public CustomerService(
            UserRepository userRepository,
            SavedItemRepository savedItemRepository,
            OfferRepository offerRepository,
            BusinessRepository businessRepository,
            VideoRepository videoRepository,
            RefreshTokenRepository refreshTokenRepository,
            AnalyticsService analyticsService
    ) {
        this.userRepository = userRepository;
        this.savedItemRepository = savedItemRepository;
        this.offerRepository = offerRepository;
        this.businessRepository = businessRepository;
        this.videoRepository = videoRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.analyticsService = analyticsService;
    }

    public record SavedItemDto(
            String savedId,
            String targetType,
            String targetId,
            String title,
            String subtitle,
            String imageUrl,
            String category,
            String distanceLabel,
            Instant expiryAt,
            OfferStatus offerStatus,
            String businessId,
            Instant savedAt
    ) {}

    public record CustomerProfileResponse(
            String id,
            String email,
            String displayName,
            UserRole role,
            UserStatus status,
            String businessId,
            UserDocument.UserPreferences preferences,
            List<SavedItemDto> saved
    ) {}

    public record UpdateCustomerRequest(
            String displayName,
            UserDocument.UserPreferences preferences,
            Boolean requestDeletion
    ) {}

    public record SaveItemRequest(
            String targetType,
            String targetId
    ) {}

    public CustomerProfileResponse getMe(String userId) {
        UserDocument user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User account not found."));
        List<SavedItemDocument> docs = savedItemRepository.findByUserIdOrderByCreatedAtDesc(userId);

        List<String> offerIds = docs.stream().filter(d -> "OFFER".equals(d.getTargetType())).map(SavedItemDocument::getTargetId).distinct().toList();
        List<String> bizIds = docs.stream().map(SavedItemDocument::getBusinessId).filter(java.util.Objects::nonNull).distinct().toList();
        List<String> videoIds = docs.stream().filter(d -> "VIDEO".equals(d.getTargetType())).map(SavedItemDocument::getTargetId).distinct().toList();

        java.util.Map<String, OfferDocument> offerMap = new java.util.HashMap<>();
        if (!offerIds.isEmpty()) offerRepository.findAllById(offerIds).forEach(o -> offerMap.put(o.getId(), o));
        java.util.Map<String, BusinessDocument> bizMap = new java.util.HashMap<>();
        if (!bizIds.isEmpty()) businessRepository.findAllById(bizIds).forEach(b -> bizMap.put(b.getId(), b));
        java.util.Map<String, VideoDocument> videoMap = new java.util.HashMap<>();
        if (!videoIds.isEmpty()) videoRepository.findAllById(videoIds).forEach(v -> videoMap.put(v.getId(), v));

        List<SavedItemDto> saved = docs.stream()
                .map(d -> hydrateSavedItem(d, offerMap, bizMap, videoMap))
                .toList();

        return new CustomerProfileResponse(
                user.getId(),
                user.getEmail(),
                user.getDisplayName(),
                user.getRole(),
                user.getStatus(),
                user.getBusinessId(),
                user.getPreferences(),
                saved
        );
    }

    public UserDocument updateMe(String userId, UpdateCustomerRequest request) {
        UserDocument user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User account not found."));

        if (request.displayName() != null && !request.displayName().isBlank()) {
            user.setDisplayName(request.displayName().trim());
        }
        if (request.preferences() != null) {
            user.setPreferences(request.preferences());
        }
        if (Boolean.TRUE.equals(request.requestDeletion())) {
            user.setDeletionRequestedAt(Instant.now());
            user.setStatus(UserStatus.SUSPENDED);
            List<RefreshTokenDocument> tokens = refreshTokenRepository.findByUserId(userId);
            tokens.forEach(t -> t.setRevoked(true));
            refreshTokenRepository.saveAll(tokens);
        }
        return userRepository.save(user);
    }

    public SavedItemDto saveItem(String userId, SaveItemRequest request) {
        if (request.targetType() == null || request.targetId() == null || request.targetId().isBlank()) {
            throw ApiException.badRequest("INVALID_SAVE", "targetType and targetId are required.");
        }
        String type = request.targetType().trim().toUpperCase();
        Optional<SavedItemDocument> existing = savedItemRepository
                .findByUserIdAndTargetTypeAndTargetId(userId, type, request.targetId());
        if (existing.isPresent()) {
            return hydrateSavedItem(existing.get());
        }

        String businessId = switch (type) {
            case "OFFER" -> offerRepository.findById(request.targetId())
                    .map(OfferDocument::getBusinessId)
                    .orElseThrow(() -> ApiException.notFound("Offer not found."));
            case "BUSINESS" -> businessRepository.findById(request.targetId())
                    .map(BusinessDocument::getId)
                    .orElseThrow(() -> ApiException.notFound("Business not found."));
            case "VIDEO" -> videoRepository.findById(request.targetId())
                    .map(VideoDocument::getBusinessId)
                    .orElseThrow(() -> ApiException.notFound("Video not found."));
            default -> throw ApiException.badRequest("INVALID_TARGET_TYPE", "Unsupported save targetType.");
        };

        SavedItemDocument doc = new SavedItemDocument();
        doc.setUserId(userId);
        doc.setTargetType(type);
        doc.setTargetId(request.targetId());
        doc.setBusinessId(businessId);
        doc = savedItemRepository.save(doc);

        analyticsService.recordEvent(
                "BUSINESS".equals(type) ? AnalyticsEventType.SAVED_BUSINESS : AnalyticsEventType.SAVED_OFFER,
                businessId, null, "OFFER".equals(type) ? request.targetId() : null, userId, null, null);

        return hydrateSavedItem(doc);
    }

    public void removeSaved(String userId, String savedId) {
        SavedItemDocument doc = savedItemRepository.findByIdAndUserId(savedId, userId)
                .orElseThrow(() -> ApiException.notFound("Saved item not found."));
        savedItemRepository.delete(doc);
    }

    private SavedItemDto hydrateSavedItem(SavedItemDocument doc) {
        java.util.Map<String, OfferDocument> offerMap = new java.util.HashMap<>();
        java.util.Map<String, BusinessDocument> bizMap = new java.util.HashMap<>();
        java.util.Map<String, VideoDocument> videoMap = new java.util.HashMap<>();
        if ("OFFER".equals(doc.getTargetType())) {
            offerRepository.findById(doc.getTargetId()).ifPresent(o -> offerMap.put(o.getId(), o));
        } else if ("VIDEO".equals(doc.getTargetType())) {
            videoRepository.findById(doc.getTargetId()).ifPresent(v -> videoMap.put(v.getId(), v));
        }
        if (doc.getBusinessId() != null) {
            businessRepository.findById(doc.getBusinessId()).ifPresent(b -> bizMap.put(b.getId(), b));
        }
        return hydrateSavedItem(doc, offerMap, bizMap, videoMap);
    }

    private SavedItemDto hydrateSavedItem(
            SavedItemDocument doc,
            java.util.Map<String, OfferDocument> offerMap,
            java.util.Map<String, BusinessDocument> bizMap,
            java.util.Map<String, VideoDocument> videoMap
    ) {
        if ("OFFER".equals(doc.getTargetType())) {
            OfferDocument offer = offerMap.get(doc.getTargetId());
            BusinessDocument biz = offer != null ? bizMap.get(offer.getBusinessId()) : null;
            return new SavedItemDto(
                    doc.getId(),
                    doc.getTargetType(),
                    doc.getTargetId(),
                    offer != null ? offer.getTitle() : "Saved Offer",
                    biz != null ? biz.getName() : "Local Business",
                    offer != null ? offer.getImageUrl() : "",
                    offer != null ? offer.getCategory() : "Local",
                    null,
                    offer != null ? offer.getEndAt() : null,
                    offer != null ? offer.getStatus() : null,
                    doc.getBusinessId(),
                    doc.getCreatedAt()
            );
        }
        if ("VIDEO".equals(doc.getTargetType())) {
            VideoDocument vid = videoMap.get(doc.getTargetId());
            BusinessDocument biz = vid != null ? bizMap.get(vid.getBusinessId()) : null;
            return new SavedItemDto(
                    doc.getId(),
                    doc.getTargetType(),
                    doc.getTargetId(),
                    vid != null ? vid.getCaption() : "Saved Video",
                    biz != null ? biz.getName() : "Local Business",
                    vid != null ? vid.getPosterUrl() : "",
                    vid != null ? vid.getCategory() : "Local",
                    null,
                    null,
                    null,
                    doc.getBusinessId(),
                    doc.getCreatedAt()
            );
        }
        BusinessDocument biz = bizMap.get(doc.getTargetId());
        return new SavedItemDto(
                doc.getId(),
                doc.getTargetType(),
                doc.getTargetId(),
                biz != null ? biz.getName() : "Saved Business",
                biz != null ? String.join(", ", biz.getCategories()) : "Local Business",
                biz != null ? biz.getCoverImageUrl() : "",
                biz != null && !biz.getCategories().isEmpty() ? biz.getCategories().get(0) : "Local",
                null,
                null,
                null,
                doc.getBusinessId(),
                doc.getCreatedAt()
        );
    }
}
