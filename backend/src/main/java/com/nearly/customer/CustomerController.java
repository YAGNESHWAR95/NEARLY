package com.nearly.customer;

import com.nearly.authentication.AuthDtos;
import com.nearly.redemption.RedemptionService;
import com.nearly.security.UserPrincipal;
import com.nearly.user.UserDocument;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/customers/me")
public class CustomerController {
    private final CustomerService customerService;
    private final RedemptionService redemptionService;

    public CustomerController(CustomerService customerService, RedemptionService redemptionService) {
        this.customerService = customerService;
        this.redemptionService = redemptionService;
    }

    @GetMapping
    public ResponseEntity<CustomerService.CustomerProfileResponse> getMe(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(customerService.getMe(principal.getId()));
    }

    @PatchMapping
    public ResponseEntity<AuthDtos.AuthUserDto> updateMe(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody CustomerService.UpdateCustomerRequest request
    ) {
        UserDocument updated = customerService.updateMe(principal.getId(), request);
        return ResponseEntity.ok(AuthDtos.AuthUserDto.from(updated));
    }

    @PostMapping("/saved")
    public ResponseEntity<CustomerService.SavedItemDto> saveItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody CustomerService.SaveItemRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(customerService.saveItem(principal.getId(), request));
    }

    @DeleteMapping("/saved/{savedId}")
    public ResponseEntity<Void> removeSaved(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String savedId
    ) {
        customerService.removeSaved(principal.getId(), savedId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/redemptions")
    public ResponseEntity<List<RedemptionService.RedemptionResultDto>> getRedemptions(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(redemptionService.getCustomerRedemptions(principal.getId()));
    }
}
