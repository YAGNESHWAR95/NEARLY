package com.nearly.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.ConstructorBinding;

import java.util.Arrays;
import java.util.List;

@ConfigurationProperties(prefix = "nearly")
public record NearlyProperties(
        SecurityProps security,
        StorageProps storage,
        PaymentProps payment,
        RateLimitProps rateLimit,
        SeedProps seed
) {
    public record SecurityProps(
            String jwtSecret,
            long jwtAccessExpirationMs,
            long jwtRefreshExpirationMs,
            String frontendOrigin,
            boolean cookieSecure,
            String cookieSameSite
    ) {
        @ConstructorBinding
        public SecurityProps {
        }

        public SecurityProps(
                String jwtSecret,
                long jwtAccessExpirationMs,
                long jwtRefreshExpirationMs,
                String frontendOrigin,
                boolean cookieSecure
        ) {
            this(jwtSecret, jwtAccessExpirationMs, jwtRefreshExpirationMs, frontendOrigin, cookieSecure, "Lax");
        }

        public List<String> allowedFrontendOrigins() {
            if (frontendOrigin == null || frontendOrigin.isBlank()) {
                return List.of();
            }
            List<String> origins = Arrays.stream(frontendOrigin.split(","))
                    .map(String::trim)
                    .map(s -> s.replaceAll("/+$", ""))
                    .filter(s -> !s.isEmpty())
                    .toList();
            if (origins.stream().anyMatch("*"::equals)) {
                throw new IllegalStateException("Wildcard CORS origin '*' is not permitted when credentials are enabled.");
            }
            return origins;
        }

        public String resolvedCookieSameSite() {
            String value = (cookieSameSite == null || cookieSameSite.isBlank()) ? "Lax" : cookieSameSite.trim();
            String normalized = switch (value.toLowerCase()) {
                case "lax" -> "Lax";
                case "strict" -> "Strict";
                case "none" -> "None";
                default -> throw new IllegalStateException("Invalid COOKIE_SAME_SITE value: " + value);
            };
            if ("None".equals(normalized) && !cookieSecure) {
                throw new IllegalStateException("COOKIE_SAME_SITE=None requires COOKIE_SECURE=true over HTTPS.");
            }
            return normalized;
        }
    }

    public record StorageProps(
            String mode,
            String localDir,
            String endpoint,
            String bucket,
            String accessKey,
            String secretKey,
            String cdnBaseUrl
    ) {}

    public record PaymentProps(String mode) {}

    public record RateLimitProps(
            boolean enabled,
            boolean useRedis,
            boolean failClosedOnRedisError
    ) {}

    public record SeedProps(boolean enabled) {}
}
