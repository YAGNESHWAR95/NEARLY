package com.nearly.redemption;

import com.nearly.analytics.AnalyticsEventType;
import com.nearly.analytics.AnalyticsService;
import com.nearly.business.BusinessDocument;
import com.nearly.business.BusinessRepository;
import com.nearly.common.HashUtil;
import com.nearly.exception.ApiException;
import com.nearly.offer.OfferDocument;
import com.nearly.offer.OfferRepository;
import com.nearly.offer.OfferStatus;
import com.nearly.offer.RedemptionMethod;
import com.nearly.realtime.NearlyWebSocketHandler;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class RedemptionService {
    private final OfferRepository offerRepository;
    private final RedemptionRepository redemptionRepository;
    private final BusinessRepository businessRepository;
    private final MongoTemplate mongoTemplate;
    private final AnalyticsService analyticsService;
    private final NearlyWebSocketHandler webSocketHandler;

    public RedemptionService(
            OfferRepository offerRepository,
            RedemptionRepository redemptionRepository,
            BusinessRepository businessRepository,
            MongoTemplate mongoTemplate,
            AnalyticsService analyticsService,
            NearlyWebSocketHandler webSocketHandler
    ) {
        this.offerRepository = offerRepository;
        this.redemptionRepository = redemptionRepository;
        this.businessRepository = businessRepository;
        this.mongoTemplate = mongoTemplate;
        this.analyticsService = analyticsService;
        this.webSocketHandler = webSocketHandler;
    }

    public record RedeemRequest(String idempotencyKey) {}

    public record VerifyTokenRequest(String token) {}

    public record RedemptionResultDto(
            String redemptionId,
            String offerId,
            String token,
            String status,
            Instant redeemedAt,
            Instant expiresAt,
            RedemptionMethod method
    ) {
        public static RedemptionResultDto from(RedemptionDocument doc) {
            return new RedemptionResultDto(
                    doc.getId(),
                    doc.getOfferId(),
                    doc.getToken(),
                    doc.getStatus(),
                    doc.getRedeemedAt() != null ? doc.getRedeemedAt() : doc.getCreatedAt(),
                    doc.getExpiresAt(),
                    doc.getMethod()
            );
        }
    }

    public RedemptionResultDto redeemOffer(String offerId, String customerId, String rawIdempotencyKey) {
        String idempotencyKey = (rawIdempotencyKey != null && !rawIdempotencyKey.isBlank())
                ? rawIdempotencyKey.trim()
                : UUID.randomUUID().toString();

        // Idempotent replay check
        Optional<RedemptionDocument> existing = redemptionRepository
                .findByOfferIdAndCustomerIdAndIdempotencyKey(offerId, customerId, idempotencyKey);
        if (existing.isPresent()) {
            return RedemptionResultDto.from(existing.get());
        }

        OfferDocument offer = offerRepository.findById(offerId)
                .orElseThrow(() -> ApiException.notFound("Offer not found."));

        Instant now = Instant.now();
        if (offer.getStatus() != OfferStatus.PUBLISHED) {
            throw ApiException.badRequest("OFFER_UNAVAILABLE", "This offer is not currently active.");
        }
        if ((offer.getStartAt() != null && offer.getStartAt().isAfter(now))
                || (offer.getEndAt() != null && !offer.getEndAt().isAfter(now))) {
            throw ApiException.badRequest("OFFER_EXPIRED", "This offer has expired or not started yet.");
        }

        int perUserLimit = offer.getPerUserLimit() != null ? offer.getPerUserLimit() : 1;
        long customerCount = redemptionRepository.countByOfferIdAndCustomerId(offerId, customerId);
        if (customerCount >= perUserLimit) {
            throw ApiException.conflict("ALREADY_REDEEMED",
                    "You have already generated a redemption token for this offer.");
        }

        // Atomic capacity reservation in MongoDB to prevent over-redemption under concurrency
        Criteria capCriteria = Criteria.where("_id").is(offerId)
                .and("status").is(OfferStatus.PUBLISHED)
                .and("endAt").gt(now);
        if (offer.getQuantityCap() != null) {
            capCriteria = capCriteria.and("redeemedCount").lt(offer.getQuantityCap());
        }
        OfferDocument updatedOffer = mongoTemplate.findAndModify(
                Query.query(capCriteria),
                new Update().inc("redeemedCount", 1),
                FindAndModifyOptions.options().returnNew(true),
                OfferDocument.class
        );
        if (updatedOffer == null) {
            throw ApiException.conflict("REDEMPTION_LIMIT_REACHED",
                    "This offer is no longer available or has reached its redemption cap.");
        }

        String token = "NRL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        RedemptionDocument doc = new RedemptionDocument();
        doc.setOfferId(offer.getId());
        doc.setCustomerId(customerId);
        doc.setBusinessId(offer.getBusinessId());
        doc.setBranchId(offer.getBranchId());
        doc.setToken(token);
        doc.setTokenHash(HashUtil.sha256Hex(token));
        doc.setIdempotencyKey(idempotencyKey);
        doc.setStatus("ISSUED");
        doc.setMethod(offer.getRedemptionMethod());
        doc.setRedeemedAt(now);
        doc.setExpiresAt(offer.getEndAt());
        doc = redemptionRepository.save(doc);

        analyticsService.recordEvent(
                AnalyticsEventType.OFFER_REDEMPTION,
                offer.getBusinessId(),
                offer.getBranchId(),
                offer.getId(),
                customerId,
                null,
                null
        );

        webSocketHandler.publishEvent(
                "redemption.created",
                offer.getBusinessId(),
                doc.getId(),
                Map.of("offerId", offer.getId(), "status", doc.getStatus()),
                true
        );

        return RedemptionResultDto.from(doc);
    }

    public RedemptionResultDto verifyMerchantToken(String rawToken, String merchantUserId, String merchantBusinessId) {
        if (rawToken == null || rawToken.isBlank()) {
            throw ApiException.badRequest("INVALID_TOKEN", "Redemption token is required.");
        }
        RedemptionDocument doc = redemptionRepository.findByTokenHash(HashUtil.sha256Hex(rawToken.trim()))
                .orElseThrow(() -> ApiException.notFound("Redemption token not found."));

        BusinessDocument biz = businessRepository.findById(doc.getBusinessId())
                .orElseThrow(() -> ApiException.notFound("Business not found."));

        boolean authorized = biz.getOwnerUserId().equals(merchantUserId)
                || (merchantBusinessId != null && merchantBusinessId.equals(biz.getId()))
                || (biz.getStaffUserIds() != null && biz.getStaffUserIds().contains(merchantUserId));
        if (!authorized) {
            throw ApiException.forbidden("You are not authorized to verify redemptions for this business.");
        }

        if ("REDEEMED".equals(doc.getStatus())) {
            throw ApiException.conflict("TOKEN_ALREADY_USED", "This redemption token has already been used.");
        }
        if (doc.getExpiresAt() != null && doc.getExpiresAt().isBefore(Instant.now())) {
            throw ApiException.badRequest("TOKEN_EXPIRED", "This redemption token has expired.");
        }

        doc.setStatus("REDEEMED");
        doc.setRedeemedAt(Instant.now());
        doc = redemptionRepository.save(doc);
        return RedemptionResultDto.from(doc);
    }

    public List<RedemptionResultDto> getCustomerRedemptions(String customerId) {
        return redemptionRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
                .map(RedemptionResultDto::from)
                .toList();
    }
}
