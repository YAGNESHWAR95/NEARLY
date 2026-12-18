package com.nearly.realtime;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public record RealtimeEventEnvelope(
        String eventId,
        String eventType,
        int schemaVersion,
        Instant occurredAt,
        String businessId,
        String resourceId,
        Map<String, Object> data
) {
    public static RealtimeEventEnvelope of(
            String eventType,
            String businessId,
            String resourceId,
            Map<String, Object> data
    ) {
        return new RealtimeEventEnvelope(
                UUID.randomUUID().toString(),
                eventType,
                1,
                Instant.now(),
                businessId,
                resourceId,
                data != null ? data : Map.of()
        );
    }
}
