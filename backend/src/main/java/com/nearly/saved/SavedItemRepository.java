package com.nearly.saved;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SavedItemRepository extends MongoRepository<SavedItemDocument, String> {
    List<SavedItemDocument> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<SavedItemDocument> findByUserIdAndTargetTypeAndTargetId(String userId, String targetType, String targetId);
    Optional<SavedItemDocument> findByIdAndUserId(String id, String userId);
}
