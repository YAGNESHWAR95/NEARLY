package com.nearly.notification;

import com.nearly.exception.ApiException;
import com.nearly.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {
    private final NotificationRepository notificationRepository;

    public NotificationController(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @GetMapping
    public ResponseEntity<List<NotificationDocument>> listNotifications(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(notificationRepository.findByUserIdOrderByCreatedAtDesc(principal.getId()));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationDocument> markRead(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        NotificationDocument doc = notificationRepository.findById(id)
                .filter(n -> n.getUserId().equals(principal.getId()))
                .orElseThrow(() -> ApiException.notFound("Notification not found."));
        doc.setRead(true);
        return ResponseEntity.ok(notificationRepository.save(doc));
    }
}
