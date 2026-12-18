package com.nearly.merchant;

import com.nearly.admin.AuditLogRepository;
import com.nearly.analytics.AnalyticsService;
import com.nearly.business.*;
import com.nearly.discovery.DiscoveryService;
import com.nearly.exception.ApiException;
import com.nearly.location.LocationUtils;
import com.nearly.offer.*;
import com.nearly.payment.ConfigurablePaymentAdapter;
import com.nearly.config.NearlyProperties;
import com.nearly.realtime.NearlyWebSocketHandler;
import com.nearly.redemption.RedemptionDocument;
import com.nearly.redemption.RedemptionRepository;
import com.nearly.redemption.RedemptionService;
import com.nearly.security.UserPrincipal;
import com.nearly.subscription.*;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import com.nearly.video.MediaStorageService;
import com.nearly.video.VideoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MerchantAndRedemptionTest {

    @Mock private BusinessRepository businessRepository;
    @Mock private BranchRepository branchRepository;
    @Mock private ProductRepository productRepository;
    @Mock private OfferRepository offerRepository;
    @Mock private VideoRepository videoRepository;
    @Mock private UserRepository userRepository;
    @Mock private SubscriptionService subscriptionService;
    @Mock private MediaStorageService mediaStorageService;
    @Mock private AuditLogRepository auditLogRepository;
    @Mock private NearlyWebSocketHandler webSocketHandler;
    @Mock private DiscoveryService discoveryService;
    @Mock private RedemptionRepository redemptionRepository;
    @Mock private MongoTemplate mongoTemplate;
    @Mock private AnalyticsService analyticsService;
    @Mock private SubscriptionPlanRepository planRepository;
    @Mock private SubscriptionRepository subscriptionRepository;

    private UserPrincipal merchantPrincipal(String id) {
        UserDocument u = new UserDocument();
        u.setId(id);
        u.setEmail(id + "@nearly.local");
        u.setDisplayName("Merchant");
        u.setRole(UserRole.MERCHANT_OWNER);
        u.setStatus(UserStatus.ACTIVE);
        return new UserPrincipal(u);
    }

    @Test
    void crossMerchantModificationIsRejectedWith403() {
        MerchantService service = new MerchantService(
                businessRepository, branchRepository, productRepository, offerRepository,
                videoRepository, userRepository, subscriptionService, mediaStorageService,
                auditLogRepository, webSocketHandler, discoveryService);

        BusinessDocument otherBiz = new BusinessDocument();
        otherBiz.setId("biz-other");
        otherBiz.setOwnerUserId("owner-A");
        when(businessRepository.findById("biz-other")).thenReturn(Optional.of(otherBiz));

        ApiException ex = assertThrows(ApiException.class, () ->
                service.updateBusiness(merchantPrincipal("owner-B"), "biz-other",
                        new MerchantService.UpdateBusinessRequest("Hijack", null, null)));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void offerEndBeforeStartIsRejectedAndInvalidCoordinatesRejected() {
        MerchantService service = new MerchantService(
                businessRepository, branchRepository, productRepository, offerRepository,
                videoRepository, userRepository, subscriptionService, mediaStorageService,
                auditLogRepository, webSocketHandler, discoveryService);

        BusinessDocument biz = new BusinessDocument();
        biz.setId("biz-1");
        biz.setOwnerUserId("owner-1");
        when(businessRepository.findById("biz-1")).thenReturn(Optional.of(biz));

        Instant now = Instant.now();
        ApiException ex = assertThrows(ApiException.class, () ->
                service.createOffer(merchantPrincipal("owner-1"),
                        new MerchantService.CreateOfferRequest(
                                "biz-1", "br-1", "Title", "Desc", "Restaurants & Cafes",
                                DiscountType.PERCENTAGE, 20, "Terms",
                                now.plus(2, ChronoUnit.DAYS), now,
                                RedemptionMethod.QR_TOKEN, null)));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());

        ApiException geoEx = assertThrows(ApiException.class, () ->
                LocationUtils.validateCoordinates(95.0, 77.6));
        assertEquals(HttpStatus.BAD_REQUEST, geoEx.getStatus());
    }

    @Test
    void videoUploadRejectsUnsupportedMimeAndOversizedFiles() {
        MerchantService service = new MerchantService(
                businessRepository, branchRepository, productRepository, offerRepository,
                videoRepository, userRepository, subscriptionService, mediaStorageService,
                auditLogRepository, webSocketHandler, discoveryService);

        BusinessDocument biz = new BusinessDocument();
        biz.setId("biz-1");
        biz.setOwnerUserId("owner-1");
        when(businessRepository.findById("biz-1")).thenReturn(Optional.of(biz));

        ApiException mimeEx = assertThrows(ApiException.class, () ->
                service.createVideoUploadIntent(merchantPrincipal("owner-1"),
                        new MerchantService.VideoUploadIntentRequest("biz-1", "br-1", "clip.exe", "application/octet-stream", 1024, 15)));
        assertEquals(HttpStatus.BAD_REQUEST, mimeEx.getStatus());

        ApiException sizeEx = assertThrows(ApiException.class, () ->
                service.createVideoUploadIntent(merchantPrincipal("owner-1"),
                        new MerchantService.VideoUploadIntentRequest("biz-1", "br-1", "big.mp4", "video/mp4", 90_000_000L, 15)));
        assertEquals(HttpStatus.BAD_REQUEST, sizeEx.getStatus());
    }

    @Test
    void redemptionBlocksExpiredOffersDuplicatesAndAtomicOverCap() {
        RedemptionService service = new RedemptionService(
                offerRepository, redemptionRepository, businessRepository, mongoTemplate, analyticsService, webSocketHandler);

        OfferDocument expired = new OfferDocument();
        expired.setId("off-exp");
        expired.setStatus(OfferStatus.PUBLISHED);
        expired.setStartAt(Instant.now().minus(5, ChronoUnit.DAYS));
        expired.setEndAt(Instant.now().minus(1, ChronoUnit.HOURS));
        when(redemptionRepository.findByOfferIdAndCustomerIdAndIdempotencyKey("off-exp", "c1", "k1"))
                .thenReturn(Optional.empty());
        when(offerRepository.findById("off-exp")).thenReturn(Optional.of(expired));

        ApiException expEx = assertThrows(ApiException.class, () -> service.redeemOffer("off-exp", "c1", "k1"));
        assertEquals(HttpStatus.BAD_REQUEST, expEx.getStatus());

        OfferDocument active = new OfferDocument();
        active.setId("off-1");
        active.setBusinessId("biz-1");
        active.setStatus(OfferStatus.PUBLISHED);
        active.setStartAt(Instant.now().minus(1, ChronoUnit.HOURS));
        active.setEndAt(Instant.now().plus(5, ChronoUnit.HOURS));
        active.setPerUserLimit(1);
        active.setQuantityCap(5);
        active.setRedemptionMethod(RedemptionMethod.QR_TOKEN);

        when(redemptionRepository.findByOfferIdAndCustomerIdAndIdempotencyKey("off-1", "c1", "k2"))
                .thenReturn(Optional.empty());
        when(offerRepository.findById("off-1")).thenReturn(Optional.of(active));
        when(redemptionRepository.countByOfferIdAndCustomerId("off-1", "c1")).thenReturn(0L);
        when(mongoTemplate.findAndModify(any(Query.class), any(Update.class), any(FindAndModifyOptions.class), eq(OfferDocument.class)))
                .thenReturn(active);
        when(redemptionRepository.save(any())).thenAnswer(inv -> {
            RedemptionDocument d = inv.getArgument(0);
            d.setId("red-1");
            return d;
        });

        RedemptionService.RedemptionResultDto result = service.redeemOffer("off-1", "c1", "k2");
        assertTrue(result.token().startsWith("NRL-"));
        assertEquals("ISSUED", result.status());

        // Second customer hitting exhausted quantity cap receives 409 Conflict
        when(redemptionRepository.findByOfferIdAndCustomerIdAndIdempotencyKey("off-1", "c2", "k3"))
                .thenReturn(Optional.empty());
        when(redemptionRepository.countByOfferIdAndCustomerId("off-1", "c2")).thenReturn(0L);
        when(mongoTemplate.findAndModify(any(Query.class), any(Update.class), any(FindAndModifyOptions.class), eq(OfferDocument.class)))
                .thenReturn(null);

        ApiException capEx = assertThrows(ApiException.class, () -> service.redeemOffer("off-1", "c2", "k3"));
        assertEquals(HttpStatus.CONFLICT, capEx.getStatus());
    }

    @Test
    void productionPaymentModeBlocksSimulatedCheckout() {
        NearlyProperties prodProps = new NearlyProperties(
                new NearlyProperties.SecurityProps("test-jwt-secret-key-minimum-64-characters-long-for-hmac-sha256-tests", 900_000L, 604_800_000L, "https://nearly.app", true),
                new NearlyProperties.StorageProps("s3", "./uploads", "", "nearly", "", "", ""),
                new NearlyProperties.PaymentProps("disabled"),
                new NearlyProperties.RateLimitProps(true, true, true),
                new NearlyProperties.SeedProps(false)
        );
        ConfigurablePaymentAdapter adapter = new ConfigurablePaymentAdapter(prodProps);
        ApiException ex = assertThrows(ApiException.class, () ->
                adapter.processCheckout("biz-1", PlanCode.GOLD, "MONTHLY", 2499));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }
}
