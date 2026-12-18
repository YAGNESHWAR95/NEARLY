package com.nearly.redemption;

import com.nearly.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class RedemptionController {
    private final RedemptionService redemptionService;

    public RedemptionController(RedemptionService redemptionService) {
        this.redemptionService = redemptionService;
    }

    @PostMapping("/offers/{offerId}/redemptions")
    public ResponseEntity<RedemptionService.RedemptionResultDto> redeemOffer(
            @PathVariable String offerId,
            @RequestBody(required = false) RedemptionService.RedeemRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        String key = request != null ? request.idempotencyKey() : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(redemptionService.redeemOffer(offerId, principal.getId(), key));
    }

    @PostMapping("/merchant/redemptions/verify")
    public ResponseEntity<RedemptionService.RedemptionResultDto> verifyToken(
            @RequestBody RedemptionService.VerifyTokenRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(redemptionService.verifyMerchantToken(
                request.token(), principal.getId(), principal.getBusinessId()));
    }
}
