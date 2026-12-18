package com.nearly.analytics;

import com.nearly.offer.OfferStatus;

import java.util.List;
import java.util.Map;

public final class AnalyticsDtos {
    private AnalyticsDtos() {}

    public record Totals(
            long videoViews,
            long profileVisits,
            long navigationIntents,
            long verifiedRedemptions,
            long saves
    ) {}

    public record DailyPoint(
            String date,
            long videoViews,
            long navigationIntents,
            long verifiedRedemptions
    ) {}

    public record CampaignPerformance(
            String offerId,
            String title,
            OfferStatus status,
            long views,
            long navigationIntents,
            long redemptions
    ) {}

    public record MerchantAnalyticsSummary(
            String businessId,
            String from,
            String to,
            Totals totals,
            List<DailyPoint> series,
            List<CampaignPerformance> campaignPerformance
    ) {}

    public record AdminPlatformAnalytics(
            long totalUsers,
            long activeCustomers,
            long registeredMerchants,
            long approvedBusinesses,
            long activeBusinesses,
            long activeOffers,
            long publishedVideos,
            Map<String, Long> subscriptionDistribution
    ) {}
}
