package com.nearly.security;

import com.nearly.config.NearlyProperties;
import com.nearly.user.UserDocument;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {
    private static final String DEV_PLACEHOLDER_SECRET =
            "change-me-local-development-only-secret-key-minimum-64-characters-long-2026";

    private final SecretKey signingKey;
    private final long accessExpirationMs;

    public JwtService(NearlyProperties properties) {
        String secret = properties.security().jwtSecret();
        if (secret == null || secret.length() < 32) {
            throw new IllegalStateException("JWT secret must be at least 32 characters long.");
        }
        if (properties.security().cookieSecure() && DEV_PLACEHOLDER_SECRET.equals(secret)) {
            throw new IllegalStateException("Production JWT_SECRET must not use the default development placeholder.");
        }
        properties.security().resolvedCookieSameSite();
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessExpirationMs = properties.security().jwtAccessExpirationMs();
    }

    public String generateAccessToken(UserDocument user) {
        Instant now = Instant.now();
        Instant expiry = now.plusMillis(accessExpirationMs);
        var builder = Jwts.builder()
                .subject(user.getId())
                .claim("email", user.getEmail())
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiry));
        if (user.getBusinessId() != null) {
            builder.claim("businessId", user.getBusinessId());
        }
        return builder.signWith(signingKey).compact();
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String extractUserId(String token) {
        return parseClaims(token).getSubject();
    }

    public Instant calculateAccessExpiry() {
        return Instant.now().plusMillis(accessExpirationMs);
    }
}
