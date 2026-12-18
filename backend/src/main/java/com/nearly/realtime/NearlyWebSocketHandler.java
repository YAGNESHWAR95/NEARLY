package com.nearly.realtime;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class NearlyWebSocketHandler extends TextWebSocketHandler {
    private static final Logger log = LoggerFactory.getLogger(NearlyWebSocketHandler.class);

    private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();
    private final ObjectMapper objectMapper;

    public NearlyWebSocketHandler(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.add(session);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.remove(session);
    }

    public void publishToBusinessAndAdmins(String businessId, RealtimeEventEnvelope envelope) {
        sendMatching(envelope, session -> {
            String role = String.valueOf(session.getAttributes().get("role"));
            String sessionBiz = (String) session.getAttributes().get("businessId");
            if ("ADMIN".equals(role) || "MODERATOR".equals(role)) {
                return true;
            }
            return businessId != null && businessId.equals(sessionBiz);
        });
    }

    public void publishPublicLifecycle(RealtimeEventEnvelope envelope) {
        sendMatching(envelope, session -> true);
    }

    public void publishToUser(String userId, RealtimeEventEnvelope envelope) {
        sendMatching(envelope, session -> userId != null && userId.equals(session.getAttributes().get("userId")));
    }

    private void sendMatching(
            RealtimeEventEnvelope envelope,
            java.util.function.Predicate<WebSocketSession> predicate
    ) {
        String json;
        try {
            json = objectMapper.writeValueAsString(envelope);
        } catch (Exception e) {
            log.warn("Failed to serialize realtime event {}: {}", envelope.eventType(), e.getMessage());
            return;
        }
        TextMessage message = new TextMessage(json);
        for (WebSocketSession session : sessions) {
            if (!session.isOpen()) {
                sessions.remove(session);
                continue;
            }
            if (predicate.test(session)) {
                try {
                    synchronized (session) {
                        session.sendMessage(message);
                    }
                } catch (Exception ex) {
                    log.debug("Failed to deliver WS frame to session {}: {}", session.getId(), ex.getMessage());
                }
            }
        }
    }

    public void publishEvent(
            String eventType,
            String businessId,
            String resourceId,
            Map<String, Object> data,
            boolean businessScopedOnly
    ) {
        RealtimeEventEnvelope envelope = RealtimeEventEnvelope.of(eventType, businessId, resourceId, data);
        if (businessScopedOnly) {
            publishToBusinessAndAdmins(businessId, envelope);
        } else {
            publishPublicLifecycle(envelope);
        }
    }
}
