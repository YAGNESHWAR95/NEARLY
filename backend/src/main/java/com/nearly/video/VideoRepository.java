package com.nearly.video;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.Instant;
import java.util.List;

public interface VideoRepository extends MongoRepository<VideoDocument, String> {
    List<VideoDocument> findByBusinessId(String businessId);
    List<VideoDocument> findByModerationStatusOrderByPublishedAtDesc(VideoModerationStatus status);
    List<VideoDocument> findByModerationStatusAndCategoryOrderByPublishedAtDesc(VideoModerationStatus status, String category);
    long countByBusinessIdAndCreatedAtAfter(String businessId, Instant since);
    long countByModerationStatus(VideoModerationStatus status);
}
