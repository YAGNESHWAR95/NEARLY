package com.nearly.security;

import com.nearly.admin.AuditLogRepository;
import com.nearly.admin.ReportRepository;
import com.nearly.analytics.AnalyticsEventRepository;
import com.nearly.business.BranchRepository;
import com.nearly.business.BusinessRepository;
import com.nearly.business.ProductRepository;
import com.nearly.category.CategoryRepository;
import com.nearly.config.CollegeDemoSeedInitializer;
import com.nearly.config.MongoUriValidator;
import com.nearly.config.NearlyProperties;
import com.nearly.exception.ApiException;
import com.nearly.offer.OfferRepository;
import com.nearly.subscription.PlanCode;
import com.nearly.subscription.SubscriptionPlanDocument;
import com.nearly.subscription.SubscriptionPlanRepository;
import com.nearly.subscription.SubscriptionRepository;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.video.LocalMediaStorageService;
import com.nearly.video.S3CompatibleMediaStorageService;
import com.nearly.video.VideoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.http.HttpStatus;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.io.ByteArrayInputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class ProductionHardeningTest {

    private NearlyProperties baseProps(boolean cookieSecure, String jwtSecret, boolean useRedis, boolean failClosed) {
        return new NearlyProperties(
                new NearlyProperties.SecurityProps(jwtSecret, 900_000L, 604_800_000L, "https://nearly.app", cookieSecure),
                new NearlyProperties.StorageProps("local", "./uploads", "https://s3.example.com", "nearly-prod", "ak", "sk", "https://cdn.nearly.app"),
                new NearlyProperties.PaymentProps("disabled"),
                new NearlyProperties.RateLimitProps(true, useRedis, failClosed),
                new NearlyProperties.SeedProps(false)
        );
    }

    @Test
    void jwtServiceRejectsPlaceholderSecretInProduction() {
        NearlyProperties props = baseProps(
                true,
                "change-me-local-development-only-secret-key-minimum-64-characters-long-2026",
                true,
                true
        );
        assertThrows(IllegalStateException.class, () -> new JwtService(props));
    }

    @Test
    @SuppressWarnings("unchecked")
    void rateLimiterSupportsRedisEnabledAndFailsClosedWhenUnavailable() {
        ObjectProvider<StringRedisTemplate> emptyProvider = mock(ObjectProvider.class);
        when(emptyProvider.getIfAvailable()).thenReturn(null);

        // Redis enabled + failClosed=true + unavailable -> fails closed (false)
        RateLimitingService failClosedLimiter = new RateLimitingService(
                baseProps(true, "prod-secret-key-minimum-64-characters-long-verified-test-1234567890", true, true),
                emptyProvider
        );
        assertFalse(failClosedLimiter.allowRequest("auth:1.2.3.4", 5, Duration.ofMinutes(1)));

        // Redis disabled -> local limiter enforces cap cleanly
        RateLimitingService localLimiter = new RateLimitingService(
                baseProps(false, "dev-secret-key-minimum-64-characters-long-verified-test-1234567890", false, false),
                emptyProvider
        );
        assertTrue(localLimiter.allowRequest("auth:1.2.3.4", 2, Duration.ofMinutes(1)));
        assertTrue(localLimiter.allowRequest("auth:1.2.3.4", 2, Duration.ofMinutes(1)));
        assertFalse(localLimiter.allowRequest("auth:1.2.3.4", 2, Duration.ofMinutes(1)));

        // Redis enabled + healthy -> delegates to StringRedisTemplate
        StringRedisTemplate redis = mock(StringRedisTemplate.class);
        ValueOperations<String, String> ops = mock(ValueOperations.class);
        when(redis.opsForValue()).thenReturn(ops);
        when(ops.increment(anyString())).thenReturn(1L, 2L, 3L);
        ObjectProvider<StringRedisTemplate> redisProvider = mock(ObjectProvider.class);
        when(redisProvider.getIfAvailable()).thenReturn(redis);

        RateLimitingService redisLimiter = new RateLimitingService(
                baseProps(true, "prod-secret-key-minimum-64-characters-long-verified-test-1234567890", true, true),
                redisProvider
        );
        assertTrue(redisLimiter.allowRequest("geo:1.2.3.4", 2, Duration.ofMinutes(1)));
        assertTrue(redisLimiter.allowRequest("geo:1.2.3.4", 2, Duration.ofMinutes(1)));
        assertFalse(redisLimiter.allowRequest("geo:1.2.3.4", 2, Duration.ofMinutes(1)));
    }

    @Test
    void localMediaStorageBlocksTraversalBadMimeAndDeletesSafely(@TempDir Path tempDir) {
        NearlyProperties props = new NearlyProperties(
                new NearlyProperties.SecurityProps("prod-secret-key-minimum-64-characters-long-verified-test-1234567890", 900_000L, 604_800_000L, "https://nearly.app", false),
                new NearlyProperties.StorageProps("local", tempDir.toString(), "", "nearly", "", "", "http://localhost:8080/api/v1/media"),
                new NearlyProperties.PaymentProps("dev-adapter"),
                new NearlyProperties.RateLimitProps(false, false, false),
                new NearlyProperties.SeedProps(false)
        );
        LocalMediaStorageService storage = new LocalMediaStorageService(props);

        ApiException traversal = assertThrows(ApiException.class, () ->
                storage.store("../escape.mp4", new ByteArrayInputStream(new byte[]{1, 2, 3}), "video/mp4"));
        assertEquals(HttpStatus.BAD_REQUEST, traversal.getStatus());

        ApiException badMime = assertThrows(ApiException.class, () ->
                storage.store("biz/bad.exe", new ByteArrayInputStream(new byte[]{1, 2, 3}), "application/octet-stream"));
        assertEquals(HttpStatus.BAD_REQUEST, badMime.getStatus());

        String url = storage.store("biz/ok.mp4", new ByteArrayInputStream(new byte[]{1, 2, 3, 4}), "video/mp4");
        assertEquals("http://localhost:8080/api/v1/media/biz/ok.mp4", url);
        assertTrue(Files.exists(tempDir.resolve("biz/ok.mp4")));

        storage.delete("biz/ok.mp4");
        assertFalse(Files.exists(tempDir.resolve("biz/ok.mp4")));
    }

    @Test
    void s3StorageValidatesCredentialsAndGeneratesPresignedUrls() {
        NearlyProperties missingCreds = new NearlyProperties(
                new NearlyProperties.SecurityProps("prod-secret-key-minimum-64-characters-long-verified-test-1234567890", 900_000L, 604_800_000L, "https://nearly.app", true),
                new NearlyProperties.StorageProps("s3", "./uploads", "", "nearly", "", "", ""),
                new NearlyProperties.PaymentProps("disabled"),
                new NearlyProperties.RateLimitProps(true, true, true),
                new NearlyProperties.SeedProps(false)
        );
        assertThrows(IllegalStateException.class, () -> new S3CompatibleMediaStorageService(missingCreds));

        NearlyProperties validS3 = baseProps(true, "prod-secret-key-minimum-64-characters-long-verified-test-1234567890", true, true);
        S3CompatibleMediaStorageService s3 = new S3CompatibleMediaStorageService(validS3);
        String uploadUrl = s3.buildUploadUrl("vid-123", "promo.mp4");
        assertTrue(uploadUrl.startsWith("https://s3.example.com/nearly-prod/videos/vid-123-promo.mp4?"));
        assertTrue(uploadUrl.contains("X-Amz-Signature="));
        assertEquals("https://cdn.nearly.app/videos/vid-123-promo.mp4", s3.resolvePublicUrl("videos/vid-123-promo.mp4"));
    }

    @Test
    void corsOriginsAndSameSiteCookieValidationEnforceSecureDefaults() {
        NearlyProperties.SecurityProps multiOrigin = new NearlyProperties.SecurityProps(
                "prod-secret-key-minimum-64-characters-long-verified-test-1234567890",
                900_000L,
                604_800_000L,
                "https://nearly.vercel.app, https://www.nearly.app",
                true,
                "None"
        );
        assertEquals(2, multiOrigin.allowedFrontendOrigins().size());
        assertEquals("None", multiOrigin.resolvedCookieSameSite());

        NearlyProperties.SecurityProps wildcardOrigin = new NearlyProperties.SecurityProps(
                "prod-secret-key-minimum-64-characters-long-verified-test-1234567890",
                900_000L,
                604_800_000L,
                "*",
                true,
                "Lax"
        );
        assertThrows(IllegalStateException.class, wildcardOrigin::allowedFrontendOrigins);

        NearlyProperties.SecurityProps insecureNoneCookie = new NearlyProperties.SecurityProps(
                "prod-secret-key-minimum-64-characters-long-verified-test-1234567890",
                900_000L,
                604_800_000L,
                "https://nearly.vercel.app",
                false,
                "None"
        );
        assertThrows(IllegalStateException.class, insecureNoneCookie::resolvedCookieSameSite);
    }

    @Test
    void collegeDemoSeederSkipsAccountsWhenEnvPasswordsMissingAndSeeds10BusinessesWhenConfigured() {
        SubscriptionPlanRepository planRepo = mock(SubscriptionPlanRepository.class);
        CategoryRepository catRepo = mock(CategoryRepository.class);
        UserRepository userRepo = mock(UserRepository.class);
        BusinessRepository bizRepo = mock(BusinessRepository.class);
        BranchRepository branchRepo = mock(BranchRepository.class);
        ProductRepository prodRepo = mock(ProductRepository.class);
        OfferRepository offerRepo = mock(OfferRepository.class);
        VideoRepository videoRepo = mock(VideoRepository.class);
        SubscriptionRepository subRepo = mock(SubscriptionRepository.class);
        AnalyticsEventRepository analyticsRepo = mock(AnalyticsEventRepository.class);
        ReportRepository reportRepo = mock(ReportRepository.class);
        AuditLogRepository auditRepo = mock(AuditLogRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);

        when(planRepo.count()).thenReturn(4L);
        when(catRepo.count()).thenReturn(6L);
        when(bizRepo.count()).thenReturn(0L);

        // Missing env passwords -> must NOT hardcode defaults or create businesses/users
        CollegeDemoSeedInitializer missingEnvSeeder = new CollegeDemoSeedInitializer(
                planRepo, catRepo, userRepo, bizRepo, branchRepo, prodRepo, offerRepo,
                videoRepo, subRepo, analyticsRepo, reportRepo, auditRepo, encoder, new MockEnvironment()
        );
        missingEnvSeeder.run();
        verify(bizRepo, never()).save(any());
        verify(userRepo, never()).save(any());

        // Valid env passwords -> seeds 10 fictional businesses & accounts cleanly
        MockEnvironment env = new MockEnvironment()
                .withProperty("DEMO_CUSTOMER_PASSWORD", "DemoCustPass#99")
                .withProperty("DEMO_MERCHANT_PASSWORD", "DemoMerchPass#99")
                .withProperty("DEMO_ADMIN_PASSWORD", "DemoAdminPass#99");

        SubscriptionPlanDocument gold = new SubscriptionPlanDocument();
        gold.setPlanCode(PlanCode.GOLD);
        gold.setDisplayName("Gold");
        gold.setPriceInr(2499);
        SubscriptionPlanDocument silver = new SubscriptionPlanDocument();
        silver.setPlanCode(PlanCode.SILVER);
        silver.setDisplayName("Silver");
        silver.setPriceInr(999);
        SubscriptionPlanDocument platinum = new SubscriptionPlanDocument();
        platinum.setPlanCode(PlanCode.PLATINUM);
        platinum.setDisplayName("Platinum");
        platinum.setPriceInr(9999);

        when(planRepo.findByPlanCode(PlanCode.GOLD)).thenReturn(Optional.of(gold));
        when(planRepo.findByPlanCode(PlanCode.SILVER)).thenReturn(Optional.of(silver));
        when(planRepo.findByPlanCode(PlanCode.PLATINUM)).thenReturn(Optional.of(platinum));
        when(encoder.encode(anyString())).thenReturn("$2a$12$encoded");
        when(userRepo.findByEmailIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(userRepo.save(any())).thenAnswer(inv -> {
            UserDocument u = inv.getArgument(0);
            if (u.getId() == null) u.setId("u-" + u.getEmail());
            return u;
        });
        when(bizRepo.save(any())).thenAnswer(inv -> {
            com.nearly.business.BusinessDocument b = inv.getArgument(0);
            if (b.getId() == null) b.setId("b-" + b.getName().hashCode());
            return b;
        });
        when(branchRepo.save(any())).thenAnswer(inv -> {
            com.nearly.business.BranchDocument br = inv.getArgument(0);
            if (br.getId() == null) br.setId("br-" + br.getName().hashCode());
            return br;
        });
        when(offerRepo.save(any())).thenAnswer(inv -> {
            com.nearly.offer.OfferDocument o = inv.getArgument(0);
            if (o.getId() == null) o.setId("off-" + o.getTitle().hashCode());
            return o;
        });

        CollegeDemoSeedInitializer configuredSeeder = new CollegeDemoSeedInitializer(
                planRepo, catRepo, userRepo, bizRepo, branchRepo, prodRepo, offerRepo,
                videoRepo, subRepo, analyticsRepo, reportRepo, auditRepo, encoder, env
        );
        configuredSeeder.run();

        verify(bizRepo, times(10)).save(any());
        verify(offerRepo, times(10)).save(any());
        verify(prodRepo, times(10)).save(any());
        verify(videoRepo, times(8)).save(any());
    }

    @Test
    void mongoUriValidatorRejectsPlaceholderHostAndLocalhostInCloudProfilesWithoutLeakingSecrets() {
        assertThrows(IllegalStateException.class,
                () -> MongoUriValidator.validateAndSanitize("", true));

        IllegalStateException placeholderEx = assertThrows(IllegalStateException.class,
                () -> MongoUriValidator.validateAndSanitize(
                        "mongodb+srv://user:SuperSecretPw123@cluster.mongodb.net/nearly_college_demo", true));
        assertFalse(placeholderEx.getMessage().contains("SuperSecretPw123"));

        IllegalStateException localEx = assertThrows(IllegalStateException.class,
                () -> MongoUriValidator.validateAndSanitize("mongodb://localhost:27017/nearly", true));
        assertFalse(localEx.getMessage().contains("SuperSecretPw123"));

        MongoUriValidator.ValidatedMongoTarget valid = MongoUriValidator.validateAndSanitize(
                "mongodb+srv://user:SuperSecretPw123@cluster0.example12.mongodb.net/nearly_college_demo?retryWrites=true",
                true);
        assertEquals("mongodb+srv", valid.scheme());
        assertEquals("cluster0.example12.mongodb.net", valid.host());
        assertEquals("nearly_college_demo", valid.database());

        NearlyProperties.SecurityProps trailingSlashOrigin = new NearlyProperties.SecurityProps(
                "prod-secret-key-minimum-64-characters-long-verified-test-1234567890",
                900_000L, 604_800_000L, "https://nearly-eta.vercel.app/", true, "None");
        assertEquals(java.util.List.of("https://nearly-eta.vercel.app"), trailingSlashOrigin.allowedFrontendOrigins());
    }
}
