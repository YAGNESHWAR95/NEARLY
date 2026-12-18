package com.nearly.admin;

import com.nearly.analytics.AnalyticsDtos;
import com.nearly.analytics.AnalyticsService;
import com.nearly.authentication.RefreshTokenDocument;
import com.nearly.authentication.RefreshTokenRepository;
import com.nearly.business.BusinessDocument;
import com.nearly.business.BusinessRepository;
import com.nearly.business.BusinessStatus;
import com.nearly.business.VerificationStatus;
import com.nearly.common.PaginatedResponse;
import com.nearly.exception.ApiException;
import com.nearly.offer.OfferDocument;
import com.nearly.offer.OfferRepository;
import com.nearly.offer.OfferStatus;
import com.nearly.realtime.NearlyWebSocketHandler;
import com.nearly.security.UserPrincipal;
import com.nearly.subscription.PlanCode;
import com.nearly.subscription.SubscriptionPlanDocument;
import com.nearly.subscription.SubscriptionPlanRepository;
import com.nearly.subscription.SubscriptionService;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import com.nearly.video.VideoDocument;
import com.nearly.video.VideoModerationStatus;
import com.nearly.video.VideoRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {
    private final BusinessRepository businessRepository;
    private final ReportRepository reportRepository;
    private final OfferRepository offerRepository;
    private final VideoRepository videoRepository;
    private final SubscriptionPlanRepository planRepository;
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final AnalyticsService analyticsService;
    private final NearlyWebSocketHandler webSocketHandler;

    public AdminService(
            BusinessRepository businessRepository,
            ReportRepository reportRepository,
            OfferRepository offerRepository,
            VideoRepository videoRepository,
            SubscriptionPlanRepository planRepository,
            AuditLogRepository auditLogRepository,
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            AnalyticsService analyticsService,
            NearlyWebSocketHandler webSocketHandler
    ) {
        this.businessRepository = businessRepository;
        this.reportRepository = reportRepository;
        this.offerRepository = offerRepository;
        this.videoRepository = videoRepository;
        this.planRepository = planRepository;
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.analyticsService = analyticsService;
        this.webSocketHandler = webSocketHandler;
    }

    public record VerificationQueueItemDto(
            String businessId,
            String businessName,
            String ownerEmail,
            List<String> categories,
            String city,
            Instant submittedAt,
            VerificationStatus status,
            String documentsSummary
    ) {
        public static VerificationQueueItemDto from(BusinessDocument doc) {
            return new VerificationQueueItemDto(
                    doc.getId(),
                    doc.getName(),
                    doc.getOwnerEmail(),
                    doc.getCategories(),
                    doc.getCity() != null ? doc.getCity() : "Bengaluru",
                    doc.getCreatedAt(),
                    doc.getVerificationStatus(),
                    doc.getDocumentsSummary()
            );
        }
    }

    public record ModerationReportDto(
            String id,
            String targetType,
            String targetId,
            String targetTitle,
            String businessName,
            String reason,
            String details,
            Instant reportedAt,
            String status
    ) {
        public static ModerationReportDto from(ReportDocument doc) {
            return new ModerationReportDto(
                    doc.getId(),
                    doc.getTargetType(),
                    doc.getTargetId(),
                    doc.getTargetTitle(),
                    doc.getBusinessName(),
                    doc.getReason(),
                    doc.getDetails(),
                    doc.getReportedAt(),
                    doc.getStatus()
            );
        }
    }

    public record AdminUserSummaryDto(
            String id,
            String email,
            String displayName,
            UserRole role,
            UserStatus status,
            String businessId,
            Instant createdAt
    ) {
        public static AdminUserSummaryDto from(UserDocument doc) {
            return new AdminUserSummaryDto(
                    doc.getId(),
                    doc.getEmail(),
                    doc.getDisplayName(),
                    doc.getRole(),
                    doc.getStatus(),
                    doc.getBusinessId(),
                    doc.getCreatedAt()
            );
        }
    }

    public record ReviewNoteRequest(String note, String reason) {}

    public record ModerateContentRequest(String decision, String reason) {}

    public record UpdatePlanRequest(
            Integer priceInr,
            Integer maxRadiusMeters,
            Integer maxActiveOffers,
            Integer maxVideosPerMonth,
            Integer branchLimit,
            Boolean active
    ) {}

    public record UpdateUserStatusRequest(UserStatus status, String reason) {}

    public PaginatedResponse<VerificationQueueItemDto> getVerifications() {
        List<VerificationQueueItemDto> items = businessRepository.findAll().stream()
                .map(VerificationQueueItemDto::from)
                .toList();
        return new PaginatedResponse<>(items, 1, items.size(), false);
    }

    public VerificationQueueItemDto approveBusiness(UserPrincipal actor, String businessId, String note) {
        BusinessDocument biz = businessRepository.findById(businessId)
                .orElseThrow(() -> ApiException.notFound("Business not found."));
        biz.setVerificationStatus(VerificationStatus.VERIFIED);
        biz.setRejectionReason(null);
        biz = businessRepository.save(biz);

        recordAudit(actor, "BUSINESS_APPROVED", "BUSINESS", biz.getId(),
                "Approved verification for " + biz.getName() + (note != null ? " — " + note : ""));

        return VerificationQueueItemDto.from(biz);
    }

    public VerificationQueueItemDto rejectBusiness(UserPrincipal actor, String businessId, String reason) {
        BusinessDocument biz = businessRepository.findById(businessId)
                .orElseThrow(() -> ApiException.notFound("Business not found."));
        biz.setVerificationStatus(VerificationStatus.REJECTED);
        biz.setRejectionReason(reason);
        biz = businessRepository.save(biz);

        recordAudit(actor, "BUSINESS_REJECTED", "BUSINESS", biz.getId(),
                "Rejected " + biz.getName() + ": " + reason);

        return VerificationQueueItemDto.from(biz);
    }

    public VerificationQueueItemDto setBusinessStatus(
            UserPrincipal actor,
            String businessId,
            BusinessStatus status,
            String reason
    ) {
        BusinessDocument biz = businessRepository.findById(businessId)
                .orElseThrow(() -> ApiException.notFound("Business not found."));
        biz.setStatus(status);
        biz = businessRepository.save(biz);

        recordAudit(actor, "BUSINESS_" + status.name(), "BUSINESS", biz.getId(),
                "Set status " + status + " for " + biz.getName() + (reason != null ? ": " + reason : ""));
        return VerificationQueueItemDto.from(biz);
    }

    public PaginatedResponse<ModerationReportDto> getReports() {
        List<ModerationReportDto> items = reportRepository.findAllByOrderByReportedAtDesc().stream()
                .map(ModerationReportDto::from)
                .toList();
        return new PaginatedResponse<>(items, 1, items.size(), false);
    }

    public ModerationReportDto moderateContent(
            UserPrincipal actor,
            String targetId,
            ModerateContentRequest request
    ) {
        if (request.decision() == null || request.reason() == null || request.reason().isBlank()) {
            throw ApiException.badRequest("INVALID_MODERATION", "Decision and moderation reason are required.");
        }
        String decision = request.decision().trim().toUpperCase();
        String businessId = null;

        if ("REMOVED".equals(decision)) {
            offerRepository.findById(targetId).ifPresent(offer -> {
                offer.setStatus(OfferStatus.REJECTED);
                offerRepository.save(offer);
            });
            videoRepository.findById(targetId).ifPresent(video -> {
                video.setModerationStatus(VideoModerationStatus.REJECTED);
                videoRepository.save(video);
            });
            businessRepository.findById(targetId).ifPresent(biz -> {
                biz.setStatus(BusinessStatus.SUSPENDED);
                businessRepository.save(biz);
            });
        } else if ("APPROVED".equals(decision)) {
            offerRepository.findById(targetId).ifPresent(offer -> {
                offer.setStatus(OfferStatus.PUBLISHED);
                offerRepository.save(offer);
            });
            videoRepository.findById(targetId).ifPresent(video -> {
                video.setModerationStatus(VideoModerationStatus.READY);
                videoRepository.save(video);
            });
        }

        OfferDocument offer = offerRepository.findById(targetId).orElse(null);
        VideoDocument video = videoRepository.findById(targetId).orElse(null);
        if (offer != null) businessId = offer.getBusinessId();
        else if (video != null) businessId = video.getBusinessId();

        List<ReportDocument> relatedReports = reportRepository.findByTargetId(targetId);
        ReportDocument updatedReport = null;
        for (ReportDocument rep : relatedReports) {
            rep.setStatus(decision);
            rep.setModeratorNote(request.reason().trim());
            updatedReport = reportRepository.save(rep);
        }

        recordAudit(actor, "CONTENT_" + decision,
                updatedReport != null ? updatedReport.getTargetType() : "CONTENT",
                targetId,
                decision + ": " + request.reason().trim());

        webSocketHandler.publishEvent(
                "moderation.status.updated",
                businessId,
                targetId,
                Map.of("decision", decision),
                true
        );

        return updatedReport != null
                ? ModerationReportDto.from(updatedReport)
                : new ModerationReportDto(targetId, "CONTENT", targetId, targetId, "", request.reason(), "", Instant.now(), decision);
    }

    public List<SubscriptionService.PlanConfigDto> getAllPlans() {
        return planRepository.findAll().stream()
                .map(SubscriptionService.PlanConfigDto::from)
                .toList();
    }

    public SubscriptionService.PlanConfigDto updatePlan(
            UserPrincipal actor,
            PlanCode planCode,
            UpdatePlanRequest request
    ) {
        SubscriptionPlanDocument plan = planRepository.findByPlanCode(planCode)
                .orElseThrow(() -> ApiException.notFound("Plan not found."));

        if (request.priceInr() != null && request.priceInr() >= 0) plan.setPriceInr(request.priceInr());
        if (request.maxRadiusMeters() != null && request.maxRadiusMeters() >= 100) plan.setMaxRadiusMeters(request.maxRadiusMeters());
        if (request.maxActiveOffers() != null && request.maxActiveOffers() >= 1) plan.setMaxActiveOffers(request.maxActiveOffers());
        if (request.maxVideosPerMonth() != null && request.maxVideosPerMonth() >= 1) plan.setMaxVideosPerMonth(request.maxVideosPerMonth());
        if (request.branchLimit() != null && request.branchLimit() >= 1) plan.setBranchLimit(request.branchLimit());
        if (request.active() != null) plan.setActive(request.active());

        plan = planRepository.save(plan);
        recordAudit(actor, "PLAN_CONFIG_UPDATED", "PLAN", planCode.name(),
                "Updated " + plan.getDisplayName() + " plan (radius=" + plan.getMaxRadiusMeters() + "m, price=" + plan.getPriceInr() + ")");

        return SubscriptionService.PlanConfigDto.from(plan);
    }

    public PaginatedResponse<AuditLogDocument> getAuditLogs() {
        List<AuditLogDocument> items = auditLogRepository.findAllByOrderByOccurredAtDesc();
        return new PaginatedResponse<>(items, 1, items.size(), false);
    }

    public PaginatedResponse<AdminUserSummaryDto> getUsers() {
        List<AdminUserSummaryDto> items = userRepository.findAll().stream()
                .map(AdminUserSummaryDto::from)
                .toList();
        return new PaginatedResponse<>(items, 1, items.size(), false);
    }

    public AdminUserSummaryDto updateUserStatus(
            UserPrincipal actor,
            String userId,
            UpdateUserStatusRequest request
    ) {
        UserDocument user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User not found."));
        user.setStatus(request.status());
        user = userRepository.save(user);

        if (request.status() == UserStatus.SUSPENDED) {
            List<RefreshTokenDocument> tokens = refreshTokenRepository.findByUserId(userId);
            tokens.forEach(t -> t.setRevoked(true));
            refreshTokenRepository.saveAll(tokens);
        }

        recordAudit(actor, "USER_" + request.status().name(), "USER", userId,
                "Updated user " + user.getEmail() + " status to " + request.status()
                        + (request.reason() != null ? ": " + request.reason() : ""));

        return AdminUserSummaryDto.from(user);
    }

    public AnalyticsDtos.AdminPlatformAnalytics getPlatformAnalytics() {
        return analyticsService.getAdminPlatformAnalytics();
    }

    private void recordAudit(
            UserPrincipal actor,
            String action,
            String targetType,
            String targetId,
            String summary
    ) {
        AuditLogDocument log = new AuditLogDocument();
        log.setActorId(actor.getId());
        log.setActorRole(actor.getRole());
        log.setAction(action);
        log.setTargetType(targetType);
        log.setTargetId(targetId);
        log.setSummary(summary);
        log.setOccurredAt(Instant.now());
        auditLogRepository.save(log);
    }
}
