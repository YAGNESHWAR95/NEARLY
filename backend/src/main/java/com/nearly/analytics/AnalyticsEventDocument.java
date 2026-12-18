package com.nearly.analytics;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/**
 * Privacy-safe analytics event document: never stores raw customer coordinates or PII.
 */
@Document(collection = "analytics_events")
@CompoundIndex(name = "idx_analytics_biz_time", def = "{'businessId': 1, 'occurredAt': 1}")
public class AnalyticsEventDocument {
    @Id
    private String id;

    @Indexed
    private AnalyticsEventType eventType;

    @Indexed
    private String businessId;

    private String branchId;
    private String campaignId;
    private String pseudonymousActorId;
    private String coarseGeoCell;

    @Indexed
    private Instant occurredAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public AnalyticsEventType getEventType() { return eventType; }
    public void setEventType(AnalyticsEventType eventType) { this.eventType = eventType; }

    public String getBusinessId() { return businessId; }
    public void setBusinessId(String businessId) { this.businessId = businessId; }

    public String getBranchId() { return branchId; }
    public void setBranchId(String branchId) { this.branchId = branchId; }

    public String getCampaignId() { return campaignId; }
    public void setCampaignId(String campaignId) { this.campaignId = campaignId; }

    public String getPseudonymousActorId() { return pseudonymousActorId; }
    public void setPseudonymousActorId(String pseudonymousActorId) { this.pseudonymousActorId = pseudonymousActorId; }

    public String getCoarseGeoCell() { return coarseGeoCell; }
    public void setCoarseGeoCell(String coarseGeoCell) { this.coarseGeoCell = coarseGeoCell; }

    public Instant getOccurredAt() { return occurredAt; }
    public void setOccurredAt(Instant occurredAt) { this.occurredAt = occurredAt; }
}
