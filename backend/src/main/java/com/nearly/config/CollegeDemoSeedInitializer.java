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
import org.springframework.core.env.Environment;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Opt-in college demonstration dataset initializer (DEMO_SEED_ENABLED=true).
 * Idempotently seeds 10 fictional businesses across 6 categories, offers, products,
 * video placeholders, and demo accounts using passwords supplied solely via environment variables.
 */
@Component
@ConditionalOnProperty(name = "nearly.demo-seed.enabled", havingValue = "true")
public class CollegeDemoSeedInitializer implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(CollegeDemoSeedInitializer.class);

    private record BizSeedSpec(
            String name,
            String description,
            String category,
            String locality,
            String address,
            double lng,
            double lat,
            String hours,
            double rating,
            int reviews,
            VerificationStatus verificationStatus,
            String productTitle,
            String productDesc,
            double productPrice,
            String offerTitle,
            String offerDesc,
            DiscountType discountType,
            int discountValue,
            String discountLabel,
            boolean trending,
            boolean sponsored,
            String videoCaption,
            List<String> hashtags,
            String bgHex,
            String accentHex
    ) {}

    private static final List<BizSeedSpec> DEMO_BUSINESSES = List.of(
            new BizSeedSpec(
                    "Copper Kettle Roasters",
                    "Single-estate Chikmagalur pour-overs, cold brew flights, and warm cardamom sourdough buns.",
                    "Restaurants & Cafes",
                    "Indiranagar",
                    "412 100 Feet Road, HAL 2nd Stage, Indiranagar",
                    77.6412, 12.9788,
                    "07:30 AM - 10:30 PM",
                    4.8, 312,
                    VerificationStatus.VERIFIED,
                    "Estate Pour-Over Flight",
                    "Guided tasting flight of washed, honey, and natural Chikmagalur coffees.",
                    380.0,
                    "25% off weekday morning pour-over + bun",
                    "Enjoy any single-estate filter brew paired with a freshly baked cardamom morning bun.",
                    DiscountType.PERCENTAGE, 25, "25% OFF",
                    true, true,
                    "Fresh cardamom buns out of the deck oven paired with washed estate pour-overs.",
                    List.of("#indiranagar", "#coffee", "#bakery"),
                    "#253B56", "#FF725E"
            ),
            new BizSeedSpec(
                    "Indiranagar Clay Studio",
                    "Beginner-friendly stoneware wheel-throwing workshops and small-batch glazed tableware.",
                    "Local Experiences",
                    "Indiranagar",
                    "88 12th Main Road, Indiranagar",
                    77.6441, 12.9749,
                    "10:00 AM - 08:00 PM",
                    4.9, 184,
                    VerificationStatus.VERIFIED,
                    "Weekend Wheel Workshop",
                    "90-minute guided stoneware pottery session including clay and firing.",
                    1200.0,
                    "INR 300 off evening stoneware trial session",
                    "Hands-on wheel session with studio clay, apron, and kiln firing included.",
                    DiscountType.FLAT, 300, "INR 300 OFF",
                    true, false,
                    "Behind the wheel: shaping matte stoneware mugs in our evening studio batch.",
                    List.of("#pottery", "#localexperiences", "#indiranagar"),
                    "#1F4F49", "#D8EF79"
            ),
            new BizSeedSpec(
                    "Loom & Lattice Craft Store",
                    "Handloom cotton shirts, block-printed totes, and natural indigo apparel from artisan clusters.",
                    "Retail & Fashion",
                    "MG Road",
                    "19 Church Street, Shanthala Nagar, MG Road",
                    77.6054, 12.9752,
                    "10:30 AM - 09:00 PM",
                    4.7, 229,
                    VerificationStatus.VERIFIED,
                    "Natural Indigo Overshirt",
                    "Breathable handwoven cotton overshirt dyed with fermented natural indigo.",
                    2150.0,
                    "20% off natural indigo handloom capsule",
                    "Applicable on handwoven kurtas, overshirts, and block-printed canvas totes.",
                    DiscountType.PERCENTAGE, 20, "20% OFF",
                    true, false,
                    "Inside our Church Street studio: fresh wooden-block prints and indigo weaves.",
                    List.of("#handloom", "#mgroad", "#sustainablefashion"),
                    "#2B3448", "#35A995"
            ),
            new BizSeedSpec(
                    "Breeze Botanical Spa",
                    "Ayurvedic herbal steam therapy, aromatic foot reflexology, and calm weekday recovery suites.",
                    "Services & Wellness",
                    "Koramangala",
                    "204 4th Block, 80 Feet Road, Koramangala",
                    77.6248, 12.9356,
                    "09:00 AM - 09:00 PM",
                    4.6, 147,
                    VerificationStatus.VERIFIED,
                    "Herbal Foot Reflexology (45m)",
                    "Warm vetiver foot soak followed by acupressure massage.",
                    950.0,
                    "30% off weekday afternoon reflexology",
                    "Calm mid-day recharge between 12 PM and 4 PM Monday through Thursday.",
                    DiscountType.PERCENTAGE, 30, "30% OFF",
                    false, true,
                    "Quiet weekday wellness rooms with freshly steeped lemongrass oil.",
                    List.of("#wellness", "#koramangala", "#selfcare"),
                    "#1E3D3A", "#FF725E"
            ),
            new BizSeedSpec(
                    "Heritage Banyan Walk",
                    "Curated 2-hour morning architectural and botanical walking trail around heritage avenues.",
                    "Tourist Attractions",
                    "Malleshwaram",
                    "15 8th Cross Road, Malleshwaram",
                    77.5651, 13.0029,
                    "06:30 AM - 06:00 PM",
                    4.9, 418,
                    VerificationStatus.VERIFIED,
                    "Old Avenue Heritage Trail Ticket",
                    "Guided morning walk covering stone temples, flower markets, and filter coffee stop.",
                    499.0,
                    "Buy 1 Get 1 on Sunday sunrise trail",
                    "Bring a friend on the Sunday 7:00 AM guided heritage and market trail.",
                    DiscountType.BOGO, 50, "BUY 1 GET 1",
                    true, false,
                    "Morning light through rain-tree canopies and spice stalls in Malleshwaram.",
                    List.of("#heritagewalk", "#malleshwaram", "#discover"),
                    "#293B2F", "#D8EF79"
            ),
            new BizSeedSpec(
                    "Monsoon Courtyard Acoustic Night",
                    "Intimate open-air indie acoustic sets, spoken word evenings, and vinyl listening nights.",
                    "Events",
                    "Jayanagar",
                    "62 11th Main Road, 4th Block, Jayanagar",
                    77.5844, 12.9254,
                    "05:00 PM - 11:00 PM",
                    4.8, 196,
                    VerificationStatus.VERIFIED,
                    "Saturday Courtyard Pass",
                    "Entry pass for live acoustic duo set plus complimentary kokum cooler.",
                    450.0,
                    "INR 150 off Saturday acoustic evening pass",
                    "Early-bird terrace seating before 7:30 PM on acoustic showcase nights.",
                    DiscountType.FLAT, 150, "INR 150 OFF",
                    true, true,
                    "Soundcheck under warm courtyard string lights in Jayanagar 4th Block.",
                    List.of("#livemusic", "#jayanagar", "#events"),
                    "#35253E", "#FF725E"
            ),
            new BizSeedSpec(
                    "Spice & Charcoal Bistro",
                    "Wood-fired coastal skewers, millet bowls, and slow-simmered regional tasting plates.",
                    "Restaurants & Cafes",
                    "Koramangala",
                    "118 1st Main Road, 4th Block, Koramangala",
                    77.6261, 12.9341,
                    "12:00 PM - 11:30 PM",
                    4.7, 275,
                    VerificationStatus.VERIFIED,
                    "Coastal Charcoal Platter",
                    "Assorted pepper-marinated skewers with kokum glaze and millet flatbread.",
                    680.0,
                    "15% off weekday lunch tasting bowls",
                    "Valid on all dine-in weekday lunch orders from 12 PM to 3:30 PM.",
                    DiscountType.PERCENTAGE, 15, "15% OFF",
                    false, false,
                    "Live charcoal sear and spiced tamarind glaze right off the grill.",
                    List.of("#koramangala", "#bistro", "#coastal"),
                    "#3E231D", "#D8EF79"
            ),
            new BizSeedSpec(
                    "Paperbark Bookshop & Press",
                    "Independent bookstore stocking regional fiction, zines, fountain inks, and letterpress cards.",
                    "Retail & Fashion",
                    "MG Road",
                    "44 Rest House Crescent, off MG Road",
                    77.6078, 12.9742,
                    "10:00 AM - 08:30 PM",
                    4.8, 163,
                    VerificationStatus.VERIFIED,
                    "Letterpress Notebook Set",
                    "Two cotton-rag stitch-bound notebooks printed on our vintage platen press.",
                    520.0,
                    "INR 100 off independent reads + stationery",
                    "Valid on curated indie fiction picks and house letterpress notebooks.",
                    DiscountType.FLAT, 100, "INR 100 OFF",
                    false, false,
                    "Hand-fed copperplate letterpress prints and curated weekend reading tables.",
                    List.of("#bookshop", "#churchstreet", "#indie"),
                    "#1C2F45", "#35A995"
            ),
            new BizSeedSpec(
                    "Zenith Pedal & Brew",
                    "Neighborhood bicycle tune-up bar, weekend sunrise group rides, and electrolyte tonics.",
                    "Local Experiences",
                    "Jayanagar",
                    "29 9th Main Road, 4th Block, Jayanagar",
                    77.5819, 12.9268,
                    "06:30 AM - 08:30 PM",
                    4.7, 118,
                    VerificationStatus.VERIFIED,
                    "Full Drivetrain Tune-Up",
                    "Deep chain clean, derailleur indexing, and brake safety inspection.",
                    650.0,
                    "20% off weekend commuter bike safety check",
                    "Includes brake tensioning, tire pressure calibration, and citrus cooler.",
                    DiscountType.PERCENTAGE, 20, "20% OFF",
                    false, false,
                    "Saturday 6:30 AM lake-loop warm-up and rapid workshop tune-ups.",
                    List.of("#cycling", "#jayanagar", "#community"),
                    "#17283F", "#D8EF79"
            ),
            new BizSeedSpec(
                    "Amber Velvet Patisserie",
                    "Small-batch pistachio tarts, burnt vanilla choux, and weekend dessert tasting boxes.",
                    "Restaurants & Cafes",
                    "Indiranagar",
                    "509 CMH Road, Indiranagar",
                    77.6389, 12.9794,
                    "10:00 AM - 10:00 PM",
                    4.5, 42,
                    VerificationStatus.PENDING,
                    "Pistachio Tart Box of 4",
                    "Four crisp almond-sable shells filled with roasted pistachio ganache.",
                    720.0,
                    "10% off launch weekend tasting box",
                    "Pending merchant verification — demo listing ready for Admin approval showcase.",
                    DiscountType.PERCENTAGE, 10, "10% OFF",
                    false, false,
                    "Torching burnt-vanilla meringue tarts ahead of weekend opening.",
                    List.of("#patisserie", "#indiranagar", "#pending"),
                    "#3B2A20", "#FF725E"
            )
    );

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
    private final Environment environment;

    public CollegeDemoSeedInitializer(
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
            PasswordEncoder passwordEncoder,
            Environment environment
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
        this.environment = environment;
    }

    @Override
    public void run(String... args) {
        seedPlans();
        seedCategories();

        if (businessRepository.count() >= 10) {
            log.info("College demo dataset already present ({} businesses). Skipping re-seed.", businessRepository.count());
            return;
        }

        Optional<String> customerPw = readRequiredPassword("DEMO_CUSTOMER_PASSWORD");
        Optional<String> merchantPw = readRequiredPassword("DEMO_MERCHANT_PASSWORD");
        Optional<String> adminPw = readRequiredPassword("DEMO_ADMIN_PASSWORD");

        if (customerPw.isEmpty() || merchantPw.isEmpty() || adminPw.isEmpty()) {
            log.warn("DEMO_SEED_ENABLED=true but DEMO_CUSTOMER_PASSWORD / DEMO_MERCHANT_PASSWORD / DEMO_ADMIN_PASSWORD "
                    + "are missing or shorter than 8 characters. Skipping demo account & business seeding.");
            return;
        }

        seedMarketplace(customerPw.get(), merchantPw.get(), adminPw.get());
        log.info("NEARLY college demonstration dataset initialized (10 fictional businesses across 6 categories).");
    }

    private Optional<String> readRequiredPassword(String key) {
        String val = environment.getProperty(key);
        if (val == null || val.isBlank() || val.trim().length() < 8) {
            return Optional.empty();
        }
        return Optional.of(val.trim());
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

    private void seedMarketplace(String customerRawPw, String merchantRawPw, String adminRawPw) {
        String encodedCust = passwordEncoder.encode(customerRawPw);
        String encodedMerch = passwordEncoder.encode(merchantRawPw);
        String encodedAdmin = passwordEncoder.encode(adminRawPw);

        UserDocument cust1 = ensureUser("customer1@nearly.demo", encodedCust, "Demo Customer One", UserRole.CUSTOMER);
        ensureUser("customer2@nearly.demo", encodedCust, "Demo Customer Two", UserRole.CUSTOMER);
        ensureUser("customer3@nearly.demo", encodedCust, "Demo Customer Three", UserRole.CUSTOMER);

        UserDocument merch1 = ensureUser("merchant1@nearly.demo", encodedMerch, "Demo Merchant Primary", UserRole.MERCHANT_OWNER);
        UserDocument merch2 = ensureUser("merchant2@nearly.demo", encodedMerch, "Demo Merchant Showcase", UserRole.MERCHANT_OWNER);
        UserDocument merchPending = ensureUser("merchant.pending@nearly.demo", encodedMerch, "Demo Pending Owner", UserRole.MERCHANT_OWNER);

        String adminEmail = environment.getProperty("DEMO_ADMIN_EMAIL", "admin@nearly.demo");
        UserDocument admin = ensureUser(adminEmail, encodedAdmin, "NEARLY Demo Admin", UserRole.ADMIN);

        SubscriptionPlanDocument gold = planRepository.findByPlanCode(PlanCode.GOLD).orElseThrow();
        SubscriptionPlanDocument silver = planRepository.findByPlanCode(PlanCode.SILVER).orElseThrow();
        SubscriptionPlanDocument platinum = planRepository.findByPlanCode(PlanCode.PLATINUM).orElse(gold);

        Instant now = Instant.now();
        List<OfferDocument> createdOffers = new ArrayList<>();
        BusinessDocument primaryBusiness = null;

        for (int i = 0; i < DEMO_BUSINESSES.size(); i++) {
            BizSeedSpec spec = DEMO_BUSINESSES.get(i);
            UserDocument owner = (spec.verificationStatus() == VerificationStatus.PENDING)
                    ? merchPending
                    : (i == 0 ? merch1 : merch2);

            BusinessDocument biz = new BusinessDocument();
            biz.setOwnerUserId(owner.getId());
            biz.setOwnerEmail(owner.getEmail());
            biz.setName(spec.name());
            biz.setDescription(spec.description());
            biz.setCategories(List.of(spec.category()));
            biz.setVerificationStatus(spec.verificationStatus());
            biz.setStatus(BusinessStatus.ACTIVE);
            biz.setCity("Bengaluru");
            biz.setRating(spec.rating());
            biz.setReviewCount(spec.reviews());
            biz.setDocumentsSummary(spec.verificationStatus() == VerificationStatus.VERIFIED
                    ? "Demo trade registration & locality proof verified"
                    : "Awaiting Admin verification in college demonstration");
            biz.setCoverImageUrl(makePlaceholderPoster(spec.bgHex(), spec.accentHex(), spec.name(), spec.locality()));
            biz = businessRepository.save(biz);

            if (i == 0) {
                primaryBusiness = biz;
                merch1.setBusinessId(biz.getId());
                userRepository.save(merch1);
            } else if (i == 1) {
                merch2.setBusinessId(biz.getId());
                userRepository.save(merch2);
            } else if (spec.verificationStatus() == VerificationStatus.PENDING) {
                merchPending.setBusinessId(biz.getId());
                userRepository.save(merchPending);
            }

            BranchDocument branch = new BranchDocument();
            branch.setBusinessId(biz.getId());
            branch.setName(spec.locality() + " Studio");
            branch.setAddress(spec.address());
            branch.setLocality(spec.locality());
            branch.setCity("Bengaluru");
            branch.setLocation(new GeoJsonPoint(spec.lng(), spec.lat()));
            branch.setOpeningHours(spec.hours());
            branch.setOpenNow(true);
            branch.setStatus("ACTIVE");
            branch = branchRepository.save(branch);

            ProductDocument prod = new ProductDocument();
            prod.setBusinessId(biz.getId());
            prod.setBranchIds(List.of(branch.getId()));
            prod.setTitle(spec.productTitle());
            prod.setDescription(spec.productDesc());
            prod.setPrice(spec.productPrice());
            prod.setCurrency("INR");
            productRepository.save(prod);

            OfferDocument offer = new OfferDocument();
            offer.setBusinessId(biz.getId());
            offer.setBranchId(branch.getId());
            offer.setCategory(spec.category());
            offer.setTitle(spec.offerTitle());
            offer.setDescription(spec.offerDesc());
            offer.setDiscountType(spec.discountType());
            offer.setDiscountValue(spec.discountValue());
            offer.setDiscountLabel(spec.discountLabel());
            offer.setTerms("Valid in-store during open hours. One redemption per customer.");
            offer.setStartAt(now.minus(1, ChronoUnit.DAYS));
            offer.setEndAt(now.plus(10 + i, ChronoUnit.DAYS));
            offer.setStatus(OfferStatus.PUBLISHED);
            offer.setRedemptionMethod(RedemptionMethod.QR_TOKEN);
            offer.setTrending(spec.trending());
            offer.setSponsored(spec.sponsored());
            offer.setImageUrl(makePlaceholderPoster(spec.bgHex(), spec.accentHex(), spec.discountLabel(), spec.name()));
            offer = offerRepository.save(offer);
            createdOffers.add(offer);

            if (i < 8) {
                VideoDocument video = new VideoDocument();
                video.setBusinessId(biz.getId());
                video.setBranchId(branch.getId());
                video.setCategory(spec.category());
                video.setCaption(spec.videoCaption());
                video.setHashtags(spec.hashtags());
                video.setLinkedOfferId(offer.getId());
                video.setDurationSeconds(15 + (i % 4) * 3);
                video.setModerationStatus(VideoModerationStatus.READY);
                video.setPublishedAt(now.minus(i + 1L, ChronoUnit.HOURS));
                video.setPosterUrl(makePlaceholderPoster(spec.bgHex(), spec.accentHex(), spec.name(), "Promo Reel · " + spec.discountLabel()));
                video.setSponsored(spec.sponsored());
                video.setViewCount(90 + i * 24L);
                videoRepository.save(video);
            }

            SubscriptionPlanDocument chosenPlan = (i == 0) ? gold : (i == 1 ? silver : platinum);
            SubscriptionDocument sub = new SubscriptionDocument();
            sub.setBusinessId(biz.getId());
            sub.setPlanCode(chosenPlan.getPlanCode());
            sub.setStatus(SubscriptionStatus.ACTIVE);
            sub.setStartsAt(now.minus(7, ChronoUnit.DAYS));
            sub.setEndsAt(now.plus(23, ChronoUnit.DAYS));
            sub.setConfigurationSnapshot(new SubscriptionDocument.PlanSnapshot(
                    chosenPlan.getPlanCode(), chosenPlan.getDisplayName(), chosenPlan.getPriceInr(),
                    chosenPlan.getBillingPeriod(), chosenPlan.getMaxRadiusMeters(), chosenPlan.getMaxActiveOffers(),
                    chosenPlan.getMaxVideosPerMonth(), chosenPlan.getAnalyticsLevel(), chosenPlan.getBranchLimit(),
                    chosenPlan.getSupportLevel(), chosenPlan.isSponsoredEligible(), chosenPlan.isActive()));
            sub.getInvoices().add(new SubscriptionDocument.InvoiceRecord(
                    "inv-demo-" + (i + 1), now.minus(7, ChronoUnit.DAYS), chosenPlan.getPriceInr(),
                    "PAID", chosenPlan.getDisplayName() + " Plan — DEMO"));
            subscriptionRepository.save(sub);

            AnalyticsEventDocument ev = new AnalyticsEventDocument();
            ev.setEventType(AnalyticsEventType.VIDEO_VIEW);
            ev.setBusinessId(biz.getId());
            ev.setBranchId(branch.getId());
            ev.setCampaignId(offer.getId());
            ev.setPseudonymousActorId("demo-seed");
            ev.setCoarseGeoCell("12.97,77.64");
            ev.setOccurredAt(now.minus(2, ChronoUnit.HOURS));
            analyticsRepository.save(ev);
        }

        if (primaryBusiness != null && !createdOffers.isEmpty()) {
            OfferDocument firstOffer = createdOffers.get(0);
            ReportDocument report = new ReportDocument();
            report.setReporterUserId(cust1.getId());
            report.setTargetType("OFFER");
            report.setTargetId(firstOffer.getId());
            report.setTargetTitle(firstOffer.getTitle());
            report.setBusinessName(primaryBusiness.getName());
            report.setReason("Terms clarification check");
            report.setDetails("Demo report ready for Admin moderation demonstration.");
            report.setStatus("OPEN");
            reportRepository.save(report);

            AuditLogDocument audit = new AuditLogDocument();
            audit.setActorId(admin.getId());
            audit.setActorRole(UserRole.ADMIN);
            audit.setAction("DEMO_DATASET_SEEDED");
            audit.setTargetType("BUSINESS");
            audit.setTargetId(primaryBusiness.getId());
            audit.setSummary("College demo dataset initialized with 10 fictional businesses.");
            audit.setOccurredAt(now);
            auditLogRepository.save(audit);
        }
    }

    private UserDocument ensureUser(String email, String encodedPassword, String displayName, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            UserDocument u = new UserDocument();
            u.setEmail(email);
            u.setPasswordHash(encodedPassword);
            u.setDisplayName(displayName);
            u.setRole(role);
            u.setStatus(UserStatus.ACTIVE);
            return userRepository.save(u);
        });
    }

    private static String makePlaceholderPoster(String bg, String accent, String title, String sub) {
        String safeTitle = escapeXml(title);
        String safeSub = escapeXml(sub);
        String svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"800\" height=\"500\" viewBox=\"0 0 800 500\">"
                + "<rect width=\"800\" height=\"500\" fill=\"" + bg + "\"/>"
                + "<circle cx=\"660\" cy=\"110\" r=\"120\" fill=\"" + accent + "\" opacity=\"0.24\"/>"
                + "<circle cx=\"140\" cy=\"410\" r=\"140\" fill=\"" + accent + "\" opacity=\"0.16\"/>"
                + "<rect x=\"48\" y=\"336\" width=\"704\" height=\"116\" rx=\"18\" fill=\"#17283F\" opacity=\"0.9\"/>"
                + "<text x=\"76\" y=\"388\" font-family=\"Inter, Arial, sans-serif\" font-size=\"28\" font-weight=\"700\" fill=\"#F6F3EA\">" + safeTitle + "</text>"
                + "<text x=\"76\" y=\"426\" font-family=\"Inter, Arial, sans-serif\" font-size=\"18\" font-weight=\"500\" fill=\"#D8EF79\">" + safeSub + "</text>"
                + "</svg>";
        return "data:image/svg+xml;utf8," + URLEncoder.encode(svg, StandardCharsets.UTF_8).replace("+", "%20");
    }

    private static String escapeXml(String s) {
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;");
    }
}
