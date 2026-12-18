package com.nearly.admin;

import com.nearly.analytics.AnalyticsDtos;
import com.nearly.business.BusinessStatus;
import com.nearly.common.PaginatedResponse;
import com.nearly.security.UserPrincipal;
import com.nearly.subscription.PlanCode;
import com.nearly.subscription.SubscriptionService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    public record PlanListResponse(List<SubscriptionService.PlanConfigDto> items) {}

    @GetMapping("/verifications")
    public ResponseEntity<PaginatedResponse<AdminService.VerificationQueueItemDto>> getVerifications() {
        return ResponseEntity.ok(adminService.getVerifications());
    }

    @PostMapping("/businesses/{id}/approve")
    public ResponseEntity<AdminService.VerificationQueueItemDto> approveBusiness(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody(required = false) AdminService.ReviewNoteRequest request
    ) {
        return ResponseEntity.ok(adminService.approveBusiness(
                principal, id, request != null ? request.note() : null));
    }

    @PostMapping("/businesses/{id}/reject")
    public ResponseEntity<AdminService.VerificationQueueItemDto> rejectBusiness(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody AdminService.ReviewNoteRequest request
    ) {
        String reason = request != null && request.reason() != null ? request.reason() : "Rejected by review";
        return ResponseEntity.ok(adminService.rejectBusiness(principal, id, reason));
    }

    @PostMapping("/businesses/{id}/suspend")
    public ResponseEntity<AdminService.VerificationQueueItemDto> suspendBusiness(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody(required = false) AdminService.ReviewNoteRequest request
    ) {
        return ResponseEntity.ok(adminService.setBusinessStatus(
                principal, id, BusinessStatus.SUSPENDED, request != null ? request.reason() : null));
    }

    @PostMapping("/businesses/{id}/activate")
    public ResponseEntity<AdminService.VerificationQueueItemDto> activateBusiness(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(adminService.setBusinessStatus(
                principal, id, BusinessStatus.ACTIVE, "Reactivated"));
    }

    @GetMapping("/reports")
    public ResponseEntity<PaginatedResponse<AdminService.ModerationReportDto>> getReports() {
        return ResponseEntity.ok(adminService.getReports());
    }

    @PostMapping("/content/{id}/moderate")
    public ResponseEntity<AdminService.ModerationReportDto> moderateContent(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody AdminService.ModerateContentRequest request
    ) {
        return ResponseEntity.ok(adminService.moderateContent(principal, id, request));
    }

    @GetMapping("/plans")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PlanListResponse> getPlans() {
        return ResponseEntity.ok(new PlanListResponse(adminService.getAllPlans()));
    }

    @PatchMapping("/plans/{planCode}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SubscriptionService.PlanConfigDto> updatePlan(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable PlanCode planCode,
            @RequestBody AdminService.UpdatePlanRequest request
    ) {
        return ResponseEntity.ok(adminService.updatePlan(principal, planCode, request));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaginatedResponse<AuditLogDocument>> getAuditLogs() {
        return ResponseEntity.ok(adminService.getAuditLogs());
    }

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PaginatedResponse<AdminService.AdminUserSummaryDto>> getUsers() {
        return ResponseEntity.ok(adminService.getUsers());
    }

    @PatchMapping("/users/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminService.AdminUserSummaryDto> updateUserStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String id,
            @RequestBody AdminService.UpdateUserStatusRequest request
    ) {
        return ResponseEntity.ok(adminService.updateUserStatus(principal, id, request));
    }

    @GetMapping("/analytics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AnalyticsDtos.AdminPlatformAnalytics> getAnalytics() {
        return ResponseEntity.ok(adminService.getPlatformAnalytics());
    }
}
