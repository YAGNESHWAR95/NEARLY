package com.nearly.subscription;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SubscriptionPlanRepository extends MongoRepository<SubscriptionPlanDocument, String> {
    Optional<SubscriptionPlanDocument> findByPlanCode(PlanCode planCode);
    List<SubscriptionPlanDocument> findByActiveTrue();
}
