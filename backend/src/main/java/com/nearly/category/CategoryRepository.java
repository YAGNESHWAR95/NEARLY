package com.nearly.category;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface CategoryRepository extends MongoRepository<CategoryDocument, String> {
    List<CategoryDocument> findByActiveTrueOrderBySortOrderAsc();
}
