package com.nearly.discovery;

import com.nearly.business.VerificationStatus;
import com.nearly.offer.DiscountType;
import com.nearly.offer.OfferStatus;
import com.nearly.offer.RedemptionMethod;
import com.nearly.video.VideoModerationStatus;

import java.time.Instant;
import java.util.List;

public final class DiscoveryDtos {
    private DiscoveryDtos() {}

    public record BranchSummaryDto(
            String id,
            String businessId,
            String name,
            String address,
            String locality,
            String city,
            double[] coordinates,
            String openingHours,
            boolean isOpenNow,
            Integer distanceMeters,
            String distanceLabel,
            String status
    ) {}

    public record ProductItemDto(
            String id,
            String businessId,
            List<String> branchIds,
            String title,
            String description,
            Double price,
            String currency,
            String imageUrl,
            String status
    ) {}

    public record OfferItemDto(
            String id,
            String businessId,
            String businessName,
            boolean businessVerified,
            String branchId,
            String branchLocality,
            String category,
            String title,
            String description,
            DiscountType discountType,
            double discountValue,
            String discountLabel,
            String terms,
            Instant startAt,
            Instant endAt,
            OfferStatus status,
            RedemptionMethod redemptionMethod,
            String couponCode,
            String imageUrl,
            Integer distanceMeters,
            String distanceLabel,
            Double rating,
            boolean sponsored,
            boolean isTrending,
            Integer perUserLimit,
            Integer quantityCap,
            int redeemedCount
    ) {}

    public record VideoItemDto(
            String id,
            String businessId,
            String businessName,
            boolean businessVerified,
            String branchId,
            String branchLocality,
            String category,
            String caption,
            List<String> hashtags,
            String linkedOfferId,
            String linkedOfferTitle,
            String linkedOfferDiscount,
            Instant linkedOfferEndAt,
            String videoUrl,
            String posterUrl,
            int durationSeconds,
            VideoModerationStatus moderationStatus,
            Instant publishedAt,
            String distanceLabel,
            long viewCount,
            long saveCount,
            boolean sponsored
    ) {}

    public record BusinessDetailDto(
            String id,
            String ownerUserId,
            String name,
            String description,
            List<String> categories,
            VerificationStatus verificationStatus,
            String status,
            String coverImageUrl,
            double rating,
            int reviewCount,
            List<BranchSummaryDto> branches,
            List<ProductItemDto> products,
            List<OfferItemDto> offers,
            List<VideoItemDto> videos
    ) {}

    public record NearbyDiscoveryResponse(
            List<OfferItemDto> items,
            List<BusinessDetailDto> popularBusinesses,
            List<VideoItemDto> videos,
            int page,
            boolean hasMore,
            String appliedArea
    ) {}

    public record SearchResponse(
            List<OfferItemDto> offers,
            List<BusinessDetailDto> businesses
    ) {}
}
