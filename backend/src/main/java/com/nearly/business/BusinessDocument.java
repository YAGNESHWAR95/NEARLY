package com.nearly.business;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.index.TextIndexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Document(collection = "businesses")
public class BusinessDocument {
    @Id
    private String id;

    @Indexed
    private String ownerUserId;

    private List<String> staffUserIds = List.of();

    @TextIndexed(weight = 3)
    private String name;

    @TextIndexed(weight = 1)
    private String description;

    @Indexed
    private List<String> categories = List.of();

    @Indexed
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    @Indexed
    private BusinessStatus status = BusinessStatus.ACTIVE;

    private String coverImageUrl;
    private double rating = 5.0;
    private int reviewCount = 0;
    private String ownerEmail;
    private String city;
    private String documentsSummary;
    private String rejectionReason;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(String ownerUserId) { this.ownerUserId = ownerUserId; }

    public List<String> getStaffUserIds() { return staffUserIds; }
    public void setStaffUserIds(List<String> staffUserIds) { this.staffUserIds = staffUserIds; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public List<String> getCategories() { return categories; }
    public void setCategories(List<String> categories) { this.categories = categories; }

    public VerificationStatus getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(VerificationStatus verificationStatus) { this.verificationStatus = verificationStatus; }

    public BusinessStatus getStatus() { return status; }
    public void setStatus(BusinessStatus status) { this.status = status; }

    public String getCoverImageUrl() { return coverImageUrl; }
    public void setCoverImageUrl(String coverImageUrl) { this.coverImageUrl = coverImageUrl; }

    public double getRating() { return rating; }
    public void setRating(double rating) { this.rating = rating; }

    public int getReviewCount() { return reviewCount; }
    public void setReviewCount(int reviewCount) { this.reviewCount = reviewCount; }

    public String getOwnerEmail() { return ownerEmail; }
    public void setOwnerEmail(String ownerEmail) { this.ownerEmail = ownerEmail; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getDocumentsSummary() { return documentsSummary; }
    public void setDocumentsSummary(String documentsSummary) { this.documentsSummary = documentsSummary; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
