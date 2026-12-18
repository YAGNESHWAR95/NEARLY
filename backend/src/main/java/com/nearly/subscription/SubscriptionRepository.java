package com.nearly.subscription;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SubscriptionRepository extends MongoRepository<SubscriptionDocument, String> {
    Optional<SubscriptionDocument> findByBusinessId(String businessId);
    List<SubscriptionDocument> findByBusinessIdIn(List<String> businessIds);
    long countByPlanCodeAndStatus(PlanCode planCode, SubscriptionStatus status);
}
