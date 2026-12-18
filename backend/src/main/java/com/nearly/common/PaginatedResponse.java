package com.nearly.common;

import java.util.List;

public record PaginatedResponse<T>(
        List<T> items,
        int page,
        long total,
        boolean hasMore
) {}
