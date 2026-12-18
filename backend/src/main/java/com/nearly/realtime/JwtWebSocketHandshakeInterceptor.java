package com.nearly.realtime;

import com.nearly.security.JwtService;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserStatus;
import io.jsonwebtoken.Claims;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.util.MultiValueMap;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;
import java.util.Optional;

@Component
public class JwtWebSocketHandshakeInterceptor implements HandshakeInterceptor {
    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtWebSocketHandshakeInterceptor(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    public boolean beforeHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Map<String, Object> attributes
    ) {
        String token = extractToken(request);
        if (token == null || token.isBlank()) {
            return false;
        }
        try {
            Claims claims = jwtService.parseClaims(token);
            String userId = claims.getSubject();
            Optional<UserDocument> userOpt = userRepository.findById(userId);
            if (userOpt.isEmpty() || userOpt.get().getStatus() != UserStatus.ACTIVE) {
                return false;
            }
            UserDocument user = userOpt.get();
            attributes.put("userId", user.getId());
            attributes.put("role", user.getRole().name());
            if (user.getBusinessId() != null) {
                attributes.put("businessId", user.getBusinessId());
            }
            return true;
        } catch (Exception ex) {
            return false;
        }
    }

    @Override
    public void afterHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Exception exception
    ) {
        // No-op
    }

    private String extractToken(ServerHttpRequest request) {
        String authHeader = request.getHeaders().getFirst("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        MultiValueMap<String, String> params =
                UriComponentsBuilder.fromUri(request.getURI()).build().getQueryParams();
        return params.getFirst("token");
    }
}
