package com.nearly.exception;

import java.time.Instant;
import java.util.Map;

public record ErrorResponse(
        String message,
        String code,
        int status,
        String traceId,
        Instant timestamp,
        Map<String, String> fieldErrors
) {}
