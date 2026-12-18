package com.nearly.subscription;

import com.nearly.exception.ApiException;
import com.nearly.payment.PaymentGatewayAdapter;
import com.nearly.realtime.NearlyWebSocketHandler;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class SubscriptionService {
    private final SubscriptionPlanRepository planRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final PaymentGatewayAdapter paymentGateway;
    private final NearlyWebSocketHandler webSocketHandler;

    public SubscriptionService(
            SubscriptionPlanRepository planRepository,
            SubscriptionRepository subscriptionRepository,
            PaymentGatewayAdapter paymentGateway,
            NearlyWebSocketHandler webSocketHandler
    ) {
        this.planRepository = planRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.paymentGateway = paymentGateway;
        this.webSocketHandler = webSocketHandler;
    }

    public record PlanConfigDto(
            PlanCode planCode,
            String displayName,
            int priceInr,
            String billingPeriod,
            int maxRadiusMeters,
            int maxActiveOffers,
            int maxVideosPerMonth,
            String analyticsLevel,
            int branchLimit,
            String supportLevel,
            boolean sponsoredEligible,
            boolean active
    ) {
        public static PlanConfigDto from(SubscriptionPlanDocument doc) {
            return new PlanConfigDto(
                    doc.getPlanCode(),
                    doc.getDisplayName(),
                    doc.getPriceInr(),
                    doc.getBillingPeriod(),
                    doc.getMaxRadiusMeters(),
                    doc.getMaxActiveOffers(),
                    doc.getMaxVideosPerMonth(),
                    doc.getAnalyticsLevel(),
                    doc.getBranchLimit(),
                    doc.getSupportLevel(),
                    doc.isSponsoredEligible(),
                    doc.isActive()
            );
        }

        public static PlanConfigDto fromSnapshot(SubscriptionDocument.PlanSnapshot snap) {
            return new PlanConfigDto(
                    snap.planCode(),
                    snap.displayName(),
                    snap.priceInr(),
                    snap.billingPeriod(),
                    snap.maxRadiusMeters(),
                    snap.maxActiveOffers(),
                    snap.maxVideosPerMonth(),
                    snap.analyticsLevel(),
                    snap.branchLimit(),
                    snap.supportLevel(),
                    snap.sponsoredEligible(),
                    snap.active()
            );
        }
    }

    public record SubscriptionDto(
            String id,
            String businessId,
            PlanCode planCode,
            SubscriptionStatus status,
            Instant startsAt,
            Instant endsAt,
            Instant trialEndsAt,
            PlanConfigDto configurationSnapshot,
            List<SubscriptionDocument.InvoiceRecord> invoices
    ) {
        public static SubscriptionDto from(SubscriptionDocument doc) {
            return new SubscriptionDto(
                    doc.getId(),
                    doc.getBusinessId(),
                    doc.getPlanCode(),
                    doc.getStatus(),
                    doc.getStartsAt(),
                    doc.getEndsAt(),
                    doc.getTrialEndsAt(),
                    PlanConfigDto.fromSnapshot(doc.getConfigurationSnapshot()),
                    doc.getInvoices()
            );
        }
    }

    public record CheckoutRequest(PlanCode planCode, String billingPeriod) {}

    public record CheckoutResponse(String checkoutUrl, SubscriptionDto subscription) {}

    public List<PlanConfigDto> listActivePlans() {
        return planRepository.findByActiveTrue().stream()
                .map(PlanConfigDto::from)
                .toList();
    }

    public SubscriptionDocument getOrProvisionDefaultTrial(String businessId) {
        return subscriptionRepository.findByBusinessId(businessId)
                .orElseGet(() -> createInitialTrial(businessId));
    }

    public SubscriptionDto getMerchantSubscription(String businessId) {
        return SubscriptionDto.from(getOrProvisionDefaultTrial(businessId));
    }

    public CheckoutResponse checkout(String businessId, CheckoutRequest request) {
        if (request.planCode() == null) {
            throw ApiException.badRequest("INVALID_PLAN", "planCode is required.");
        }
        SubscriptionPlanDocument plan = planRepository.findByPlanCode(request.planCode())
                .filter(SubscriptionPlanDocument::isActive)
                .orElseThrow(() -> ApiException.notFound("Selected subscription plan is not available."));

        String period = "YEARLY".equalsIgnoreCase(request.billingPeriod()) ? "YEARLY" : "MONTHLY";
        // Always compute authoritative price server-side from plan configuration
        int amountInr = "YEARLY".equals(period) ? plan.getPriceInr() * 10 : plan.getPriceInr();

        PaymentGatewayAdapter.PaymentResult paymentResult =
                paymentGateway.processCheckout(businessId, plan.getPlanCode(), period, amountInr);
        if (!paymentResult.succeeded()) {
            throw ApiException.badRequest("PAYMENT_FAILED", paymentResult.message());
        }

        SubscriptionDocument sub = getOrProvisionDefaultTrial(businessId);
        Instant now = Instant.now();
        Instant endsAt = "YEARLY".equals(period)
                ? now.plus(365, ChronoUnit.DAYS)
                : now.plus(30, ChronoUnit.DAYS);

        sub.setPlanCode(plan.getPlanCode());
        sub.setStatus(SubscriptionStatus.ACTIVE);
        sub.setStartsAt(now);
        sub.setEndsAt(endsAt);
        sub.setBillingProviderRef(paymentResult.providerRef());
        sub.setConfigurationSnapshot(toSnapshot(plan));
        sub.getInvoices().add(0, new SubscriptionDocument.InvoiceRecord(
                "inv-" + UUID.randomUUID().toString().substring(0, 8),
                now,
                amountInr,
                "PAID",
                plan.getDisplayName() + " Plan — " + period
        ));
        sub = subscriptionRepository.save(sub);

        webSocketHandler.publishEvent(
                "subscription.status.updated",
                businessId,
                sub.getId(),
                Map.of("planCode", sub.getPlanCode().name(), "status", sub.getStatus().name()),
                true
        );

        return new CheckoutResponse(null, SubscriptionDto.from(sub));
    }

    public SubscriptionDto cancelSubscription(String businessId) {
        SubscriptionDocument sub = getOrProvisionDefaultTrial(businessId);
        sub.setStatus(SubscriptionStatus.CANCELLED);
        sub = subscriptionRepository.save(sub);
        return SubscriptionDto.from(sub);
    }

    private SubscriptionDocument createInitialTrial(String businessId) {
        SubscriptionPlanDocument silver = planRepository.findByPlanCode(PlanCode.SILVER)
                .orElseGet(() -> {
                    SubscriptionPlanDocument fallback = new SubscriptionPlanDocument();
                    fallback.setPlanCode(PlanCode.SILVER);
                    fallback.setDisplayName("Silver");
                    fallback.setPriceInr(999);
                    fallback.setMaxRadiusMeters(1000);
                    fallback.setMaxActiveOffers(4);
                    fallback.setMaxVideosPerMonth(6);
                    fallback.setAnalyticsLevel("BASIC");
                    fallback.setBranchLimit(1);
                    fallback.setSupportLevel("Standard");
                    fallback.setSponsoredEligible(false);
                    fallback.setActive(true);
                    return fallback;
                });

        Instant now = Instant.now();
        SubscriptionDocument sub = new SubscriptionDocument();
        sub.setBusinessId(businessId);
        sub.setPlanCode(silver.getPlanCode());
        sub.setStatus(SubscriptionStatus.TRIALING);
        sub.setStartsAt(now);
        sub.setTrialEndsAt(now.plus(30, ChronoUnit.DAYS));
        sub.setEndsAt(now.plus(30, ChronoUnit.DAYS));
        sub.setConfigurationSnapshot(toSnapshot(silver));
        return subscriptionRepository.save(sub);
    }

    private SubscriptionDocument.PlanSnapshot toSnapshot(SubscriptionPlanDocument plan) {
        return new SubscriptionDocument.PlanSnapshot(
                plan.getPlanCode(),
                plan.getDisplayName(),
                plan.getPriceInr(),
                plan.getBillingPeriod(),
                plan.getMaxRadiusMeters(),
                plan.getMaxActiveOffers(),
                plan.getMaxVideosPerMonth(),
                plan.getAnalyticsLevel(),
                plan.getBranchLimit(),
                plan.getSupportLevel(),
                plan.isSponsoredEligible(),
                plan.isActive()
        );
    }
}
