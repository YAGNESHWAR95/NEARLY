package com.nearly.discovery;

import com.nearly.business.BranchDocument;
import com.nearly.business.BusinessDocument;
import com.nearly.business.ProductDocument;
import com.nearly.business.VerificationStatus;
import com.nearly.location.LocationUtils;
import com.nearly.offer.OfferDocument;
import com.nearly.video.VideoDocument;

import java.util.List;

public final class DiscoveryMapper {
    private DiscoveryMapper() {}

    public static DiscoveryDtos.BranchSummaryDto toBranchDto(BranchDocument doc, Integer distanceMeters) {
        double[] coords = doc.getLocation() != null
                ? new double[]{doc.getLocation().getX(), doc.getLocation().getY()}
                : new double[]{77.6408, 12.9784};
        return new DiscoveryDtos.BranchSummaryDto(
                doc.getId(),
                doc.getBusinessId(),
                doc.getName(),
                doc.getAddress(),
                doc.getLocality(),
                doc.getCity(),
                coords,
                doc.getOpeningHours(),
                doc.isOpenNow(),
                distanceMeters,
                LocationUtils.formatApproximateDistance(distanceMeters),
                doc.getStatus()
        );
    }

    public static DiscoveryDtos.ProductItemDto toProductDto(ProductDocument doc) {
        return new DiscoveryDtos.ProductItemDto(
                doc.getId(),
                doc.getBusinessId(),
                doc.getBranchIds(),
                doc.getTitle(),
                doc.getDescription(),
                doc.getPrice(),
                doc.getCurrency(),
                doc.getImageUrl(),
                doc.getStatus()
        );
    }

    public static DiscoveryDtos.OfferItemDto toOfferDto(
            OfferDocument doc,
            BusinessDocument biz,
            BranchDocument branch,
            Integer distanceMeters
    ) {
        return new DiscoveryDtos.OfferItemDto(
                doc.getId(),
                doc.getBusinessId(),
                biz != null ? biz.getName() : "Local Business",
                biz != null && biz.getVerificationStatus() == VerificationStatus.VERIFIED,
                doc.getBranchId(),
                branch != null ? branch.getLocality() : "Nearby",
                doc.getCategory(),
                doc.getTitle(),
                doc.getDescription(),
                doc.getDiscountType(),
                doc.getDiscountValue(),
                doc.getDiscountLabel(),
                doc.getTerms(),
                doc.getStartAt(),
                doc.getEndAt(),
                doc.getStatus(),
                doc.getRedemptionMethod(),
                doc.getCouponCode(),
                doc.getImageUrl(),
                distanceMeters,
                LocationUtils.formatApproximateDistance(distanceMeters),
                biz != null ? biz.getRating() : 4.5,
                doc.isSponsored(),
                doc.isTrending(),
                doc.getPerUserLimit(),
                doc.getQuantityCap(),
                doc.getRedeemedCount()
        );
    }

    public static DiscoveryDtos.VideoItemDto toVideoDto(
            VideoDocument doc,
            BusinessDocument biz,
            BranchDocument branch,
            OfferDocument linkedOffer,
            Integer distanceMeters
    ) {
        return new DiscoveryDtos.VideoItemDto(
                doc.getId(),
                doc.getBusinessId(),
                biz != null ? biz.getName() : "Local Business",
                biz != null && biz.getVerificationStatus() == VerificationStatus.VERIFIED,
                doc.getBranchId(),
                branch != null ? branch.getLocality() : "Nearby",
                doc.getCategory(),
                doc.getCaption(),
                doc.getHashtags() != null ? doc.getHashtags() : List.of(),
                doc.getLinkedOfferId(),
                linkedOffer != null ? linkedOffer.getTitle() : null,
                linkedOffer != null ? linkedOffer.getDiscountLabel() : null,
                linkedOffer != null ? linkedOffer.getEndAt() : null,
                doc.getVideoUrl(),
                doc.getPosterUrl(),
                doc.getDurationSeconds(),
                doc.getModerationStatus(),
                doc.getPublishedAt(),
                LocationUtils.formatApproximateDistance(distanceMeters),
                doc.getViewCount(),
                doc.getSaveCount(),
                doc.isSponsored()
        );
    }

    public static DiscoveryDtos.BusinessDetailDto toBusinessDto(
            BusinessDocument biz,
            List<DiscoveryDtos.BranchSummaryDto> branches,
            List<DiscoveryDtos.ProductItemDto> products,
            List<DiscoveryDtos.OfferItemDto> offers,
            List<DiscoveryDtos.VideoItemDto> videos
    ) {
        return new DiscoveryDtos.BusinessDetailDto(
                biz.getId(),
                biz.getOwnerUserId(),
                biz.getName(),
                biz.getDescription(),
                biz.getCategories(),
                biz.getVerificationStatus(),
                biz.getStatus().name(),
                biz.getCoverImageUrl(),
                biz.getRating(),
                biz.getReviewCount(),
                branches,
                products,
                offers,
                videos
        );
    }
}
