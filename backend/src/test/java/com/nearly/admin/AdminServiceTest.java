package com.nearly.admin;

import com.nearly.analytics.AnalyticsService;
import com.nearly.authentication.RefreshTokenRepository;
import com.nearly.business.BusinessDocument;
import com.nearly.business.BusinessRepository;
import com.nearly.business.VerificationStatus;
import com.nearly.offer.OfferRepository;
import com.nearly.realtime.NearlyWebSocketHandler;
import com.nearly.security.UserPrincipal;
import com.nearly.subscription.PlanCode;
import com.nearly.subscription.SubscriptionPlanDocument;
import com.nearly.subscription.SubscriptionPlanRepository;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import com.nearly.video.VideoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock private BusinessRepository businessRepository;
    @Mock private ReportRepository reportRepository;
    @Mock private OfferRepository offerRepository;
    @Mock private VideoRepository videoRepository;
    @Mock private SubscriptionPlanRepository planRepository;
    @Mock private AuditLogRepository auditLogRepository;
    @Mock private UserRepository userRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private AnalyticsService analyticsService;
    @Mock private NearlyWebSocketHandler webSocketHandler;

    private UserPrincipal adminPrincipal() {
        UserDocument u = new UserDocument();
        u.setId("admin-1");
        u.setEmail("admin@nearly.local");
        u.setDisplayName("Admin");
        u.setRole(UserRole.ADMIN);
        u.setStatus(UserStatus.ACTIVE);
        return new UserPrincipal(u);
    }

    @Test
    void approveBusinessCreatesAuditLogAndUpdatesStatus() {
        AdminService service = new AdminService(
                businessRepository, reportRepository, offerRepository, videoRepository,
                planRepository, auditLogRepository, userRepository, refreshTokenRepository,
                analyticsService, webSocketHandler);

        BusinessDocument biz = new BusinessDocument();
        biz.setId("biz-1");
        biz.setName("Loom & Indigo");
        biz.setCategories(List.of("Retail & Fashion"));
        biz.setVerificationStatus(VerificationStatus.PENDING);

        when(businessRepository.findById("biz-1")).thenReturn(Optional.of(biz));
        when(businessRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        AdminService.VerificationQueueItemDto res =
                service.approveBusiness(adminPrincipal(), "biz-1", "Verified store docs");

        assertEquals(VerificationStatus.VERIFIED, res.status());
        verify(auditLogRepository, times(1)).save(any(AuditLogDocument.class));
    }

    @Test
    void updatePlanPersistsNewRadiusAndLogsAuditRecord() {
        AdminService service = new AdminService(
                businessRepository, reportRepository, offerRepository, videoRepository,
                planRepository, auditLogRepository, userRepository, refreshTokenRepository,
                analyticsService, webSocketHandler);

        SubscriptionPlanDocument gold = new SubscriptionPlanDocument();
        gold.setPlanCode(PlanCode.GOLD);
        gold.setDisplayName("Gold");
        gold.setPriceInr(2499);
        gold.setMaxRadiusMeters(500);
        gold.setMaxActiveOffers(10);
        gold.setMaxVideosPerMonth(15);
        gold.setBranchLimit(3);
        gold.setAnalyticsLevel("STANDARD");
        gold.setActive(true);

        when(planRepository.findByPlanCode(PlanCode.GOLD)).thenReturn(Optional.of(gold));
        when(planRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var updated = service.updatePlan(
                adminPrincipal(),
                PlanCode.GOLD,
                new AdminService.UpdatePlanRequest(2799, 750, 12, null, null, null));

        assertEquals(2799, updated.priceInr());
        assertEquals(750, updated.maxRadiusMeters());
        verify(auditLogRepository, times(1)).save(any(AuditLogDocument.class));
    }
}
