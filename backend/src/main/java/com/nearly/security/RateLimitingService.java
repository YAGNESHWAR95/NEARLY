package com.nearly.security;

import com.nearly.config.NearlyProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Rate limiter backed by Redis when useRedis=true.
 * When failClosedOnRedisError=true (production), Redis unavailability fails closed for protected
 * limits instead of allowing unlimited distributed traffic.
 */
@Service
public class RateLimitingService {
    private static final Logger log = LoggerFactory.getLogger(RateLimitingService.class);

    private final NearlyProperties properties;
    private final StringRedisTemplate redisTemplate;
    private final Map<String, WindowCounter> localCounters = new ConcurrentHashMap<>();

    private record WindowCounter(long windowStartMs, AtomicInteger count) {}

    public RateLimitingService(
            NearlyProperties properties,
            ObjectProvider<StringRedisTemplate> redisProvider
    ) {
        this.properties = properties;
        this.redisTemplate = redisProvider.getIfAvailable();
    }

    public boolean allowRequest(String key, int maxRequests, Duration window) {
        if (!properties.rateLimit().enabled()) {
            return true;
        }
        if (properties.rateLimit().useRedis()) {
            if (redisTemplate == null) {
                log.error("Redis rate limiting is enabled but StringRedisTemplate is unavailable for key={}", key);
                if (properties.rateLimit().failClosedOnRedisError()) {
                    return false;
                }
            } else {
                try {
                    Long current = redisTemplate.opsForValue().increment("rl:" + key);
                    if (current != null && current == 1L) {
                        redisTemplate.expire("rl:" + key, window);
                    }
                    return current != null && current <= maxRequests;
                } catch (Exception ex) {
                    log.error("Redis rate limiting error for key={}: {}", key, ex.getMessage());
                    if (properties.rateLimit().failClosedOnRedisError()) {
                        return false;
                    }
                }
            }
        }
        long now = System.currentTimeMillis();
        long windowMs = window.toMillis();
        if (localCounters.size() > 5000) {
            localCounters.entrySet().removeIf(entry -> (now - entry.getValue().windowStartMs()) >= windowMs);
        }
        WindowCounter counter = localCounters.compute(key, (k, existing) -> {
            if (existing == null || (now - existing.windowStartMs()) >= windowMs) {
                return new WindowCounter(now, new AtomicInteger(1));
            }
            existing.count().incrementAndGet();
            return existing;
        });
        return counter.count().get() <= maxRequests;
    }
}
