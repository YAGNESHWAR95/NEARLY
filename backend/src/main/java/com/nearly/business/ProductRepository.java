package com.nearly.business;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ProductRepository extends MongoRepository<ProductDocument, String> {
    List<ProductDocument> findByBusinessId(String businessId);
}
