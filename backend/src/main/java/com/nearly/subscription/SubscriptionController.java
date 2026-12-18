package com.nearly.subscription;

import com.nearly.exception.ApiException;
import com.nearly.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class SubscriptionController {
    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    public record PlanListResponse(List<SubscriptionService.PlanConfigDto> items) {}

    @GetMapping("/subscriptions/plans")
    public ResponseEntity<PlanListResponse> listPlans() {
        return ResponseEntity.ok(new PlanListResponse(subscriptionService.listActivePlans()));
    }

    @GetMapping("/merchant/subscription")
    public ResponseEntity<SubscriptionService.SubscriptionDto> getMerchantSubscription(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal.getBusinessId() == null) {
            throw ApiException.badRequest("NO_BUSINESS", "Create your business profile before managing subscriptions.");
        }
        return ResponseEntity.ok(subscriptionService.getMerchantSubscription(principal.getBusinessId()));
    }

    @PostMapping("/merchant/subscription/checkout")
    public ResponseEntity<SubscriptionService.CheckoutResponse> checkout(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody SubscriptionService.CheckoutRequest request
    ) {
        if (principal.getBusinessId() == null) {
            throw ApiException.badRequest("NO_BUSINESS", "Create your business profile before selecting a plan.");
        }
        return ResponseEntity.ok(subscriptionService.checkout(principal.getBusinessId(), request));
    }

    @PostMapping("/merchant/subscription/cancel")
    public ResponseEntity<SubscriptionService.SubscriptionDto> cancel(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        if (principal.getBusinessId() == null) {
            throw ApiException.badRequest("NO_BUSINESS", "No active business subscription found.");
        }
        return ResponseEntity.ok(subscriptionService.cancelSubscription(principal.getBusinessId()));
    }
}
