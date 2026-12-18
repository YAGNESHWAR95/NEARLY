package com.nearly.admin;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ReportRepository extends MongoRepository<ReportDocument, String> {
    List<ReportDocument> findAllByOrderByReportedAtDesc();
    List<ReportDocument> findByTargetId(String targetId);
    long countByStatus(String status);
}
