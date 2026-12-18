package com.nearly.config;

import com.nearly.admin.AuditLogDocument;
import com.nearly.admin.AuditLogRepository;
import com.nearly.admin.ReportDocument;
import com.nearly.admin.ReportRepository;
import com.nearly.analytics.AnalyticsEventDocument;
import com.nearly.analytics.AnalyticsEventRepository;
import com.nearly.analytics.AnalyticsEventType;
import com.nearly.business.*;
import com.nearly.category.CategoryDocument;
import com.nearly.category.CategoryRepository;
import com.nearly.offer.*;
import com.nearly.subscription.*;
import com.nearly.user.UserDocument;
import com.nearly.user.UserRepository;
import com.nearly.user.UserRole;
import com.nearly.user.UserStatus;
import com.nearly.video.VideoDocument;
import com.nearly.video.VideoModerationStatus;
import com.nearly.video.VideoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Local development seed data initializer.
 * Disabled in production (nearly.seed.enabled=false in application-prod.yml).
 */
@Component
@ConditionalOnProperty(name = "nearly.seed.enabled", havingValue = "true")
public class DevSeedInitializer implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DevSeedInitializer.class);

    private final SubscriptionPlanRepository planRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;
    private final BranchRepository branchRepository;
    private final ProductRepository productRepository;
    private final OfferRepository offerRepository;
    private final VideoRepository videoRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final AnalyticsEventRepository analyticsRepository;
    private final ReportRepository reportRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    public DevSeedInitializer(
            SubscriptionPlanRepository planRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            BusinessRepository businessRepository,
            BranchRepository branchRepository,
            ProductRepository productRepository,
            OfferRepository offerRepository,
            VideoRepository videoRepository,
            SubscriptionRepository subscriptionRepository,
            AnalyticsEventRepository analyticsRepository,
            ReportRepository reportRepository,
            AuditLogRepository auditLogRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.planRepository = planRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.businessRepository = businessRepository;
        this.branchRepository = branchRepository;
        this.productRepository = productRepository;
        this.offerRepository = offerRepository;
        this.videoRepository = videoRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.analyticsRepository = analyticsRepository;
        this.reportRepository = reportRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        try {
            seedPlans();
            seedCategories();
            if (userRepository.count() > 0) {
                return;
            }
            seedDemoUsersAndMarketplace();
            log.info("NEARLY dev seed data initialized successfully.");
        } catch (Exception ex) {
            log.warn("Skipping dev seed initialization (MongoDB unavailable?): {}", ex.getMessage());
        }
    }

    private void seedPlans() {
        if (planRepository.count() > 0) return;
        planRepository.saveAll(List.of(
                makePlan(PlanCode.SILVER, "Silver", 999, 1000, 4, 6, "BASIC", 1, "Standard", false),
                makePlan(PlanCode.GOLD, "Gold", 2499, 500, 10, 15, "STANDARD", 3, "Standard", true),
                makePlan(PlanCode.DIAMOND, "Diamond", 4999, 200, 25, 40, "ADVANCED", 5, "Priority", true),
                makePlan(PlanCode.PLATINUM, "Platinum", 9999, 3000, 100, 120, "MULTI_BRANCH", 25, "Dedicated account support", true)
        ));
    }

    private SubscriptionPlanDocument makePlan(
            PlanCode code, String name, int price, int radius, int offers, int videos,
            String analytics, int branches, String support, boolean sponsored
    ) {
        SubscriptionPlanDocument p = new SubscriptionPlanDocument();
        p.setPlanCode(code);
        p.setDisplayName(name);
        p.setPriceInr(price);
        p.setMaxRadiusMeters(radius);
        p.setMaxActiveOffers(offers);
        p.setMaxVideosPerMonth(videos);
        p.setAnalyticsLevel(analytics);
        p.setBranchLimit(branches);
        p.setSupportLevel(support);
        p.setSponsoredEligible(sponsored);
        p.setActive(true);
        return p;
    }

    private void seedCategories() {
        if (categoryRepository.count() > 0) return;
        List<String> names = List.of(
                "Restaurants & Cafes",
                "Retail & Fashion",
                "Local Experiences",
                "Services & Wellness",
                "Tourist Attractions",
                "Events"
        );
        for (int i = 0; i < names.size(); i++) {
            CategoryDocument cat = new CategoryDocument();
            cat.setSlug(names.get(i).toLowerCase().replaceAll("[^a-z0-9]+", "-"));
            cat.setName(names.get(i));
            cat.setSortOrder(i + 1);
            cat.setActive(true);
            categoryRepository.save(cat);
        }
    }

    private void seedDemoUsersAndMarketplace() {
        String encodedPw = passwordEncoder.encode("NearlyDemo#2026");

        UserDocument customer = new UserDocument();
        customer.setEmail("ananya@nearly.local");
        customer.setPasswordHash(encodedPw);
        customer.setDisplayName("Ananya Rao");
        customer.setRole(UserRole.CUSTOMER);
        customer.setStatus(UserStatus.ACTIVE);
        customer = userRepository.save(customer);

        UserDocument merchant = new UserDocument();
        merchant.setEmail("roast@nearly.local");
        merchant.setPasswordHash(encodedPw);
        merchant.setDisplayName("Vikram Menon");
        merchant.setRole(UserRole.MERCHANT_OWNER);
        merchant.setStatus(UserStatus.ACTIVE);
        merchant = userRepository.save(merchant);

        UserDocument admin = new UserDocument();
        admin.setEmail("admin@nearly.local");
        admin.setPasswordHash(encodedPw);
        admin.setDisplayName("Meera Krishnan");
        admin.setRole(UserRole.ADMIN);
        admin.setStatus(UserStatus.ACTIVE);
        admin = userRepository.save(admin);

        BusinessDocument biz = new BusinessDocument();
        biz.setOwnerUserId(merchant.getId());
        biz.setOwnerEmail(merchant.getEmail());
        biz.setName("Copper Kettle Roasters");
        biz.setDescription("Single-estate Chikmagalur pour-overs, cold brew flights, and freshly baked sourdough tarts.");
        biz.setCategories(List.of("Restaurants & Cafes"));
        biz.setVerificationStatus(VerificationStatus.VERIFIED);
        biz.setStatus(BusinessStatus.ACTIVE);
        biz.setCity("Bengaluru");
        biz.setRating(4.8);
        biz.setReviewCount(312);
        biz.setDocumentsSummary("FSSAI + GST + Indiranagar storefront verified");
        biz.setCoverImageUrl("https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80");
        biz = businessRepository.save(biz);

        merchant.setBusinessId(biz.getId());
        userRepository.save(merchant);

        BranchDocument branch = new BranchDocument();
        branch.setBusinessId(biz.getId());
        branch.setName("Indiranagar Flagship");
        branch.setAddress("412 100 Feet Road, HAL 2nd Stage");
        branch.setLocality("Indiranagar");
        branch.setCity("Bengaluru");
        branch.setLocation(new GeoJsonPoint(77.6412, 12.9788));
        branch.setOpeningHours("07:30 AM - 10:30 PM");
        branch.setOpenNow(true);
        branch.setStatus("ACTIVE");
        branch = branchRepository.save(branch);

        ProductDocument prod = new ProductDocument();
        prod.setBusinessId(biz.getId());
        prod.setBranchIds(List.of(branch.getId()));
        prod.setTitle("Estate Pour-Over Flight");
        prod.setDescription("Guided tasting of washed, honey, and natural Chikmagalur origins.");
        prod.setPrice(380.0);
        prod.setCurrency("INR");
        productRepository.save(prod);

        Instant now = Instant.now();
        OfferDocument offer = new OfferDocument();
        offer.setBusinessId(biz.getId());
        offer.setBranchId(branch.getId());
        offer.setCategory("Restaurants & Cafes");
        offer.setTitle("25% off weekday morning pour-over + cardamom bun");
        offer.setDescription("Enjoy any single-estate filter brew paired with a freshly baked cardamom morning bun.");
        offer.setDiscountType(DiscountType.PERCENTAGE);
        offer.setDiscountValue(25);
        offer.setDiscountLabel("25% OFF");
        offer.setTerms("Valid Mon-Fri 7:30 AM to 11:30 AM. One redemption per customer.");
        offer.setStartAt(now.minus(1, ChronoUnit.DAYS));
        offer.setEndAt(now.plus(7, ChronoUnit.DAYS));
        offer.setStatus(OfferStatus.PUBLISHED);
        offer.setRedemptionMethod(RedemptionMethod.QR_TOKEN);
        offer.setTrending(true);
        offer.setImageUrl(biz.getCoverImageUrl());
        offer = offerRepository.save(offer);

        VideoDocument video = new VideoDocument();
        video.setBusinessId(biz.getId());
        video.setBranchId(branch.getId());
        video.setCategory("Restaurants & Cafes");
        video.setCaption("Morning batch of cardamom buns out of the deck oven + washed estate pour-overs.");
        video.setHashtags(List.of("#indiranagar", "#coffee", "#bakery"));
        video.setLinkedOfferId(offer.getId());
        video.setDurationSeconds(18);
        video.setModerationStatus(VideoModerationStatus.READY);
        video.setPublishedAt(now.minus(4, ChronoUnit.HOURS));
        video.setPosterUrl(biz.getCoverImageUrl());
        video.setViewCount(142);
        videoRepository.save(video);

        SubscriptionPlanDocument gold = planRepository.findByPlanCode(PlanCode.GOLD).orElseThrow();
        SubscriptionDocument sub = new SubscriptionDocument();
        sub.setBusinessId(biz.getId());
        sub.setPlanCode(PlanCode.GOLD);
        sub.setStatus(SubscriptionStatus.ACTIVE);
        sub.setStartsAt(now.minus(10, ChronoUnit.DAYS));
        sub.setEndsAt(now.plus(20, ChronoUnit.DAYS));
        sub.setConfigurationSnapshot(new SubscriptionDocument.PlanSnapshot(
                gold.getPlanCode(), gold.getDisplayName(), gold.getPriceInr(), gold.getBillingPeriod(),
                gold.getMaxRadiusMeters(), gold.getMaxActiveOffers(), gold.getMaxVideosPerMonth(),
                gold.getAnalyticsLevel(), gold.getBranchLimit(), gold.getSupportLevel(),
                gold.isSponsoredEligible(), gold.isActive()));
        sub.getInvoices().add(new SubscriptionDocument.InvoiceRecord(
                "inv-seed-1", now.minus(10, ChronoUnit.DAYS), 2499, "PAID", "Gold Plan — MONTHLY"));
        subscriptionRepository.save(sub);

        AnalyticsEventDocument ev = new AnalyticsEventDocument();
        ev.setEventType(AnalyticsEventType.VIDEO_VIEW);
        ev.setBusinessId(biz.getId());
        ev.setBranchId(branch.getId());
        ev.setCampaignId(offer.getId());
        ev.setPseudonymousActorId("seed");
        ev.setCoarseGeoCell("12.98,77.64");
        ev.setOccurredAt(now.minus(1, ChronoUnit.HOURS));
        analyticsRepository.save(ev);

        ReportDocument report = new ReportDocument();
        report.setReporterUserId(customer.getId());
        report.setTargetType("OFFER");
        report.setTargetId(offer.getId());
        report.setTargetTitle(offer.getTitle());
        report.setBusinessName(biz.getName());
        report.setReason("Clarification requested");
        report.setDetails("Check whether decaf pour-over options are included in morning combo.");
        report.setStatus("OPEN");
        reportRepository.save(report);

        AuditLogDocument audit = new AuditLogDocument();
        audit.setActorId(admin.getId());
        audit.setActorRole(UserRole.ADMIN);
        audit.setAction("BUSINESS_APPROVED");
        audit.setTargetType("BUSINESS");
        audit.setTargetId(biz.getId());
        audit.setSummary("Initial verification approved for Copper Kettle Roasters");
        audit.setOccurredAt(now.minus(9, ChronoUnit.DAYS));
        auditLogRepository.save(audit);
    }
}
