package com.nearly.subscription;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "subscription_plans")
public class SubscriptionPlanDocument {
    @Id
    private String id;

    @Indexed(unique = true)
    private PlanCode planCode;

    private String displayName;
    private int priceInr;
    private String billingPeriod = "MONTHLY";
    private int maxRadiusMeters;
    private int maxActiveOffers;
    private int maxVideosPerMonth;
    private String analyticsLevel; // BASIC, STANDARD, ADVANCED, MULTI_BRANCH
    private int branchLimit;
    private String supportLevel;
    private boolean sponsoredEligible;
    private boolean active = true;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public PlanCode getPlanCode() { return planCode; }
    public void setPlanCode(PlanCode planCode) { this.planCode = planCode; }

    public String getDisplayName() { return displayName; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }

    public int getPriceInr() { return priceInr; }
    public void setPriceInr(int priceInr) { this.priceInr = priceInr; }

    public String getBillingPeriod() { return billingPeriod; }
    public void setBillingPeriod(String billingPeriod) { this.billingPeriod = billingPeriod; }

    public int getMaxRadiusMeters() { return maxRadiusMeters; }
    public void setMaxRadiusMeters(int maxRadiusMeters) { this.maxRadiusMeters = maxRadiusMeters; }

    public int getMaxActiveOffers() { return maxActiveOffers; }
    public void setMaxActiveOffers(int maxActiveOffers) { this.maxActiveOffers = maxActiveOffers; }

    public int getMaxVideosPerMonth() { return maxVideosPerMonth; }
    public void setMaxVideosPerMonth(int maxVideosPerMonth) { this.maxVideosPerMonth = maxVideosPerMonth; }

    public String getAnalyticsLevel() { return analyticsLevel; }
    public void setAnalyticsLevel(String analyticsLevel) { this.analyticsLevel = analyticsLevel; }

    public int getBranchLimit() { return branchLimit; }
    public void setBranchLimit(int branchLimit) { this.branchLimit = branchLimit; }

    public String getSupportLevel() { return supportLevel; }
    public void setSupportLevel(String supportLevel) { this.supportLevel = supportLevel; }

    public boolean isSponsoredEligible() { return sponsoredEligible; }
    public void setSponsoredEligible(boolean sponsoredEligible) { this.sponsoredEligible = sponsoredEligible; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
