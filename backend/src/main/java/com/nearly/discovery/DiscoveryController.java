package com.nearly.discovery;

import com.nearly.category.CategoryDocument;
import com.nearly.common.PaginatedResponse;
import com.nearly.security.UserPrincipal;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class DiscoveryController {
    private final DiscoveryService discoveryService;

    public DiscoveryController(DiscoveryService discoveryService) {
        this.discoveryService = discoveryService;
    }

    @GetMapping("/discovery/nearby")
    public ResponseEntity<DiscoveryDtos.NearbyDiscoveryResponse> getNearby(
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer radius,
            @RequestParam(defaultValue = "1") int page
    ) {
        return ResponseEntity.ok(discoveryService.getNearby(lat, lng, area, category, radius, page));
    }

    @GetMapping("/search")
    public ResponseEntity<DiscoveryDtos.SearchResponse> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String area,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double minDiscount,
            @RequestParam(required = false) Boolean openNow,
            @RequestParam(required = false) Boolean expiringSoon
    ) {
        return ResponseEntity.ok(discoveryService.search(q, area, category, minDiscount, openNow, expiringSoon));
    }

    @GetMapping("/businesses/{businessId}")
    public ResponseEntity<DiscoveryDtos.BusinessDetailDto> getBusiness(
            @PathVariable String businessId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(discoveryService.getBusinessDetail(
                businessId, principal != null ? principal.getId() : null));
    }

    @GetMapping("/branches/{branchId}")
    public ResponseEntity<DiscoveryDtos.BranchSummaryDto> getBranch(
            @PathVariable String branchId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(discoveryService.getBranch(
                branchId, principal != null ? principal.getId() : null));
    }

    @GetMapping("/offers/{offerId}")
    public ResponseEntity<DiscoveryDtos.OfferItemDto> getOffer(
            @PathVariable String offerId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(discoveryService.getOffer(
                offerId, principal != null ? principal.getId() : null));
    }

    @GetMapping("/videos/feed")
    public ResponseEntity<PaginatedResponse<DiscoveryDtos.VideoItemDto>> getVideosFeed(
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "1") int page
    ) {
        return ResponseEntity.ok(discoveryService.getVideosFeed(category, page));
    }

    @GetMapping("/categories")
    public ResponseEntity<List<CategoryDocument>> getCategories() {
        return ResponseEntity.ok(discoveryService.getCategories());
    }
}
