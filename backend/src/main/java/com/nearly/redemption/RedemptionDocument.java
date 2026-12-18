package com.nearly.redemption;

import com.nearly.offer.RedemptionMethod;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "redemptions")
@CompoundIndex(name = "idx_redemption_idemp", def = "{'offerId': 1, 'customerId': 1, 'idempotencyKey': 1}", unique = true)
@CompoundIndex(name = "idx_redemption_offer_customer", def = "{'offerId': 1, 'customerId': 1}")
public class RedemptionDocument {
    @Id
    private String id;

    @Indexed
    private String offerId;

    @Indexed
    private String customerId;

    @Indexed
    private String businessId;

    private String branchId;

    @Indexed(unique = true)
    private String tokenHash;

    private String token;
    private String idempotencyKey;
    private String status = "ISSUED"; // ISSUED, REDEEMED
    private RedemptionMethod method;
    private Instant redeemedAt;
    private Instant expiresAt;

    @CreatedDate
    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getOfferId() { return offerId; }
    public void setOfferId(String offerId) { this.offerId = offerId; }

    public String getCustomerId() { return customerId; }
    public void setCustomerId(String customerId) { this.customerId = customerId; }

    public String getBusinessId() { return businessId; }
    public void setBusinessId(String businessId) { this.businessId = businessId; }

    public String getBranchId() { return branchId; }
    public void setBranchId(String branchId) { this.branchId = branchId; }

    public String getTokenHash() { return tokenHash; }
    public void setTokenHash(String tokenHash) { this.tokenHash = tokenHash; }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getIdempotencyKey() { return idempotencyKey; }
    public void setIdempotencyKey(String idempotencyKey) { this.idempotencyKey = idempotencyKey; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public RedemptionMethod getMethod() { return method; }
    public void setMethod(RedemptionMethod method) { this.method = method; }

    public Instant getRedeemedAt() { return redeemedAt; }
    public void setRedeemedAt(Instant redeemedAt) { this.redeemedAt = redeemedAt; }

    public Instant getExpiresAt() { return expiresAt; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
