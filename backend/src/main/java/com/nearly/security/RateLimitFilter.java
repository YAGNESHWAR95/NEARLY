package com.nearly.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;

@Component
public class RateLimitFilter extends OncePerRequestFilter {
    private final RateLimitingService rateLimitingService;

    public RateLimitFilter(RateLimitingService rateLimitingService) {
        this.rateLimitingService = rateLimitingService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String path = request.getRequestURI();
        String clientIp = request.getRemoteAddr();

        int limit = 0;
        String bucket = null;
        if (path.startsWith("/api/v1/auth/login") || path.startsWith("/api/v1/auth/register")) {
            limit = 20;
            bucket = "auth:" + clientIp;
        } else if (path.startsWith("/api/v1/discovery") || path.startsWith("/api/v1/search")) {
            limit = 120;
            bucket = "geo:" + clientIp;
        } else if (path.contains("/redemptions") || path.startsWith("/api/v1/reports")) {
            limit = 30;
            bucket = "action:" + clientIp;
        }

        if (bucket != null && !rateLimitingService.allowRequest(bucket, limit, Duration.ofMinutes(1))) {
            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write(
                    "{\"message\":\"Too many requests. Please slow down and try again shortly.\",\"code\":\"RATE_LIMITED\",\"status\":429}");
            return;
        }

        filterChain.doFilter(request, response);
    }
}
