package com.nearly.business;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface BusinessRepository extends MongoRepository<BusinessDocument, String> {
    Optional<BusinessDocument> findFirstByOwnerUserId(String ownerUserId);
    List<BusinessDocument> findByStatusAndVerificationStatus(BusinessStatus status, VerificationStatus verificationStatus);
    List<BusinessDocument> findByVerificationStatus(VerificationStatus verificationStatus);
    long countByVerificationStatus(VerificationStatus verificationStatus);
}
