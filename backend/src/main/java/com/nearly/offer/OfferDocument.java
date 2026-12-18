package com.nearly.offer;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.TextIndexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "offers")
@CompoundIndex(name = "idx_offer_status_end", def = "{'status': 1, 'endAt': 1}")
@CompoundIndex(name = "idx_offer_biz_status", def = "{'businessId': 1, 'status': 1}")
public class OfferDocument {
    @Id
    private String id;

    @Indexed
    private String businessId;

    @Indexed
    private String branchId;

    @Indexed
    private String category;

    @TextIndexed(weight = 3)
    private String title;

    @TextIndexed(weight = 1)
    private String description;

    private DiscountType discountType;
    private double discountValue;
    private String discountLabel;
    private String terms;
    private Instant startAt;
    private Instant endAt;
    private OfferStatus status = OfferStatus.PUBLISHED;
    private RedemptionMethod redemptionMethod = RedemptionMethod.QR_TOKEN;
    private String couponCode;
    private String imageUrl;
    private boolean sponsored = false;
    private boolean isTrending = false;
    private Integer perUserLimit = 1;
    private Integer quantityCap;
    private int redeemedCount = 0;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getBusinessId() { return businessId; }
    public void setBusinessId(String businessId) { this.businessId = businessId; }

    public String getBranchId() { return branchId; }
    public void setBranchId(String branchId) { this.branchId = branchId; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public DiscountType getDiscountType() { return discountType; }
    public void setDiscountType(DiscountType discountType) { this.discountType = discountType; }

    public double getDiscountValue() { return discountValue; }
    public void setDiscountValue(double discountValue) { this.discountValue = discountValue; }

    public String getDiscountLabel() { return discountLabel; }
    public void setDiscountLabel(String discountLabel) { this.discountLabel = discountLabel; }

    public String getTerms() { return terms; }
    public void setTerms(String terms) { this.terms = terms; }

    public Instant getStartAt() { return startAt; }
    public void setStartAt(Instant startAt) { this.startAt = startAt; }

    public Instant getEndAt() { return endAt; }
    public void setEndAt(Instant endAt) { this.endAt = endAt; }

    public OfferStatus getStatus() { return status; }
    public void setStatus(OfferStatus status) { this.status = status; }

    public RedemptionMethod getRedemptionMethod() { return redemptionMethod; }
    public void setRedemptionMethod(RedemptionMethod redemptionMethod) { this.redemptionMethod = redemptionMethod; }

    public String getCouponCode() { return couponCode; }
    public void setCouponCode(String couponCode) { this.couponCode = couponCode; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public boolean isSponsored() { return sponsored; }
    public void setSponsored(boolean sponsored) { this.sponsored = sponsored; }

    public boolean isTrending() { return isTrending; }
    public void setTrending(boolean trending) { isTrending = trending; }

    public Integer getPerUserLimit() { return perUserLimit; }
    public void setPerUserLimit(Integer perUserLimit) { this.perUserLimit = perUserLimit; }

    public Integer getQuantityCap() { return quantityCap; }
    public void setQuantityCap(Integer quantityCap) { this.quantityCap = quantityCap; }

    public int getRedeemedCount() { return redeemedCount; }
    public void setRedeemedCount(int redeemedCount) { this.redeemedCount = redeemedCount; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
