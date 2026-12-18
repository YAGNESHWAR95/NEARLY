package com.nearly.business;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BranchRepository extends MongoRepository<BranchDocument, String> {
    List<BranchDocument> findByBusinessId(String businessId);
    long countByBusinessId(String businessId);
}
