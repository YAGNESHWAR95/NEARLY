package com.nearly.subscription;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "subscriptions")
public class SubscriptionDocument {
    @Id
    private String id;

    @Indexed(unique = true)
    private String businessId;

    private PlanCode planCode;
    private SubscriptionStatus status;
    private Instant startsAt;
    private Instant endsAt;
    private Instant trialEndsAt;
    private String billingProviderRef;
    private PlanSnapshot configurationSnapshot;
    private List<InvoiceRecord> invoices = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public record PlanSnapshot(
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
    ) {}

    public record InvoiceRecord(
            String id,
            Instant date,
            int amountInr,
            String status,
            String description
    ) {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getBusinessId() { return businessId; }
    public void setBusinessId(String businessId) { this.businessId = businessId; }

    public PlanCode getPlanCode() { return planCode; }
    public void setPlanCode(PlanCode planCode) { this.planCode = planCode; }

    public SubscriptionStatus getStatus() { return status; }
    public void setStatus(SubscriptionStatus status) { this.status = status; }

    public Instant getStartsAt() { return startsAt; }
    public void setStartsAt(Instant startsAt) { this.startsAt = startsAt; }

    public Instant getEndsAt() { return endsAt; }
    public void setEndsAt(Instant endsAt) { this.endsAt = endsAt; }

    public Instant getTrialEndsAt() { return trialEndsAt; }
    public void setTrialEndsAt(Instant trialEndsAt) { this.trialEndsAt = trialEndsAt; }

    public String getBillingProviderRef() { return billingProviderRef; }
    public void setBillingProviderRef(String billingProviderRef) { this.billingProviderRef = billingProviderRef; }

    public PlanSnapshot getConfigurationSnapshot() { return configurationSnapshot; }
    public void setConfigurationSnapshot(PlanSnapshot configurationSnapshot) { this.configurationSnapshot = configurationSnapshot; }

    public List<InvoiceRecord> getInvoices() { return invoices; }
    public void setInvoices(List<InvoiceRecord> invoices) { this.invoices = invoices; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
