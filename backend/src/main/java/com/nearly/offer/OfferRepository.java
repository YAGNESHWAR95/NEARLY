package com.nearly.offer;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.Instant;
import java.util.List;

public interface OfferRepository extends MongoRepository<OfferDocument, String> {
    List<OfferDocument> findByBusinessId(String businessId);
    List<OfferDocument> findByBusinessIdInAndStatusAndEndAtAfter(List<String> businessIds, OfferStatus status, Instant now);
    long countByBusinessIdAndStatus(String businessId, OfferStatus status);
    List<OfferDocument> findByStatusAndEndAtAfter(OfferStatus status, Instant now);
    List<OfferDocument> findByStatusAndEndAtBefore(OfferStatus status, Instant now);
    long countByStatusAndEndAtAfter(OfferStatus status, Instant now);
}
