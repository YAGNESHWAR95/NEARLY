package com.nearly.integration;

import com.nearly.business.*;
import com.nearly.discovery.DiscoveryService;
import com.nearly.offer.*;
import com.nearly.redemption.RedemptionService;
import com.nearly.subscription.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.MongoDBContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

@SpringBootTest
@Testcontainers(disabledWithoutDocker = true)
class MongoIntegrationTest {

    @Container
    static MongoDBContainer mongo = new MongoDBContainer("mongo:7.0");

    @DynamicPropertySource
    static void mongoProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.mongodb.uri", mongo::getReplicaSetUrl);
        registry.add("nearly.seed.enabled", () -> "false");
    }

    @Autowired private BusinessRepository businessRepository;
    @Autowired private BranchRepository branchRepository;
    @Autowired private OfferRepository offerRepository;
    @Autowired private SubscriptionRepository subscriptionRepository;
    @Autowired private DiscoveryService discoveryService;
    @Autowired private RedemptionService redemptionService;

    @Test
    void geospatialDiscoveryAndAtomicRedemptionWorkAgainstRealMongo() {
        BusinessDocument biz = new BusinessDocument();
        biz.setOwnerUserId("owner-it");
        biz.setName("Integration Coffee");
        biz.setDescription("Roastery");
        biz.setCategories(List.of("Restaurants & Cafes"));
        biz.setVerificationStatus(VerificationStatus.VERIFIED);
        biz.setStatus(BusinessStatus.ACTIVE);
        biz = businessRepository.save(biz);

        BranchDocument branch = new BranchDocument();
        branch.setBusinessId(biz.getId());
        branch.setName("Flagship");
        branch.setAddress("100ft Rd");
        branch.setLocality("Indiranagar");
        branch.setCity("Bengaluru");
        branch.setLocation(new GeoJsonPoint(77.6412, 12.9788));
        branch.setStatus("ACTIVE");
        branch = branchRepository.save(branch);

        SubscriptionDocument sub = new SubscriptionDocument();
        sub.setBusinessId(biz.getId());
        sub.setPlanCode(PlanCode.SILVER);
        sub.setStatus(SubscriptionStatus.ACTIVE);
        sub.setStartsAt(Instant.now());
        sub.setEndsAt(Instant.now().plus(30, ChronoUnit.DAYS));
        sub.setConfigurationSnapshot(new SubscriptionDocument.PlanSnapshot(
                PlanCode.SILVER, "Silver", 999, "MONTHLY", 1000, 4, 6, "BASIC", 1, "Standard", false, true));
        subscriptionRepository.save(sub);

        OfferDocument offer = new OfferDocument();
        offer.setBusinessId(biz.getId());
        offer.setBranchId(branch.getId());
        offer.setCategory("Restaurants & Cafes");
        offer.setTitle("15% Off Filter");
        offer.setDescription("Valid today");
        offer.setDiscountType(DiscountType.PERCENTAGE);
        offer.setDiscountValue(15);
        offer.setDiscountLabel("15% OFF");
        offer.setTerms("In-store");
        offer.setStartAt(Instant.now().minus(1, ChronoUnit.HOURS));
        offer.setEndAt(Instant.now().plus(5, ChronoUnit.HOURS));
        offer.setStatus(OfferStatus.PUBLISHED);
        offer.setRedemptionMethod(RedemptionMethod.QR_TOKEN);
        offer.setQuantityCap(1);
        offer = offerRepository.save(offer);

        var nearby = discoveryService.getNearby(12.9784, 77.6408, "Indiranagar", null, 1000, 1);
        assertFalse(nearby.items().isEmpty());

        var redeemed = redemptionService.redeemOffer(offer.getId(), "cust-it-1", "key-it-1");
        assertEquals("ISSUED", redeemed.status());
    }
}
