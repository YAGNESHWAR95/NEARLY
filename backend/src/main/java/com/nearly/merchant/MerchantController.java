package com.nearly.merchant;

import com.nearly.analytics.AnalyticsDtos;
import com.nearly.analytics.AnalyticsService;
import com.nearly.discovery.DiscoveryDtos;
import com.nearly.exception.ApiException;
import com.nearly.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/merchant")
public class MerchantController {
    private final MerchantService merchantService;
    private final AnalyticsService analyticsService;

    public MerchantController(MerchantService merchantService, AnalyticsService analyticsService) {
        this.merchantService = merchantService;
        this.analyticsService = analyticsService;
    }

    @PostMapping("/businesses")
    public ResponseEntity<DiscoveryDtos.BusinessDetailDto> createBusiness(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody MerchantService.CreateBusinessRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(merchantService.createBusiness(principal, request));
    }

    @PatchMapping("/businesses/{id}")
    public ResponseEntity<DiscoveryDtos.BusinessDetailDto> updateBusiness(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody MerchantService.UpdateBusinessRequest request
    ) {
        return ResponseEntity.ok(merchantService.updateBusiness(principal, id, request));
    }

    @PostMapping("/businesses/{id}/branches")
    public ResponseEntity<DiscoveryDtos.BranchSummaryDto> createBranch(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody MerchantService.CreateBranchRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(merchantService.createBranch(principal, id, request));
    }

    @PostMapping("/products")
    public ResponseEntity<DiscoveryDtos.ProductItemDto> createProduct(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody MerchantService.CreateProductRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(merchantService.createProduct(principal, request));
    }

    @PostMapping("/offers")
    public ResponseEntity<DiscoveryDtos.OfferItemDto> createOffer(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody MerchantService.CreateOfferRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(merchantService.createOffer(principal, request));
    }

    @PatchMapping("/offers/{id}")
    public ResponseEntity<DiscoveryDtos.OfferItemDto> updateOffer(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody MerchantService.UpdateOfferRequest request
    ) {
        return ResponseEntity.ok(merchantService.updateOffer(principal, id, request));
    }

    @PostMapping("/videos/upload-intent")
    public ResponseEntity<MerchantService.VideoUploadIntentResponse> createVideoUploadIntent(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody MerchantService.VideoUploadIntentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(merchantService.createVideoUploadIntent(principal, request));
    }

    @PostMapping("/videos/{id}/publish")
    public ResponseEntity<DiscoveryDtos.VideoItemDto> publishVideo(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @Valid @RequestBody MerchantService.PublishVideoRequest request
    ) {
        return ResponseEntity.ok(merchantService.publishVideo(principal, id, request));
    }

    @GetMapping("/analytics")
    public ResponseEntity<AnalyticsDtos.MerchantAnalyticsSummary> getAnalytics(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String branchId
    ) {
        if (principal.getBusinessId() == null) {
            throw ApiException.badRequest("NO_BUSINESS", "No business linked to your merchant account.");
        }
        merchantService.requireOwnedBusiness(principal, principal.getBusinessId());
        return ResponseEntity.ok(analyticsService.getMerchantSummary(
                principal.getBusinessId(), from, to, branchId));
    }
}
