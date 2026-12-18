package com.nearly.redemption;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface RedemptionRepository extends MongoRepository<RedemptionDocument, String> {
    Optional<RedemptionDocument> findByOfferIdAndCustomerIdAndIdempotencyKey(
            String offerId, String customerId, String idempotencyKey);
    long countByOfferIdAndCustomerId(String offerId, String customerId);
    Optional<RedemptionDocument> findByTokenHash(String tokenHash);
    List<RedemptionDocument> findByCustomerIdOrderByCreatedAtDesc(String customerId);
}
