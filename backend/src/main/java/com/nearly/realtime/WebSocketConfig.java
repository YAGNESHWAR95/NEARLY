package com.nearly.realtime;

import com.nearly.config.NearlyProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {
    private final NearlyWebSocketHandler handler;
    private final JwtWebSocketHandshakeInterceptor handshakeInterceptor;
    private final NearlyProperties properties;

    public WebSocketConfig(
            NearlyWebSocketHandler handler,
            JwtWebSocketHandshakeInterceptor handshakeInterceptor,
            NearlyProperties properties
    ) {
        this.handler = handler;
        this.handshakeInterceptor = handshakeInterceptor;
        this.properties = properties;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(handler, "/ws")
                .addInterceptors(handshakeInterceptor)
                .setAllowedOrigins(properties.security().allowedFrontendOrigins().toArray(String[]::new));
    }
}
