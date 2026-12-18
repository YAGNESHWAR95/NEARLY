package com.nearly.analytics;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.Instant;
import java.util.List;

public interface AnalyticsEventRepository extends MongoRepository<AnalyticsEventDocument, String> {
    List<AnalyticsEventDocument> findByBusinessIdAndOccurredAtBetween(String businessId, Instant from, Instant to);
}
