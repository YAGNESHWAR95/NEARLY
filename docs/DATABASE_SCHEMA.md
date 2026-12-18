# NEARLY MongoDB Database Schema

## Collections & Indexes

| Collection | Key Fields | Indexes |
|---|---|---|
| `users` | `email`, `passwordHash`, `displayName`, `role`, `status`, `businessId`, `preferences`, `deletionRequestedAt`, `createdAt`, `updatedAt` | Unique index on `email` |
| `businesses` | `ownerUserId`, `staffUserIds`, `name`, `description`, `categories`, `verificationStatus`, `status`, `rating`, `reviewCount` | Text index on `name`, `description`; indexes on `ownerUserId`, `verificationStatus`, `status`, `categories` |
| `business_branches` | `businessId`, `name`, `address`, `locality`, `city`, `location` (`GeoJsonPoint [lng, lat]`), `openingHours`, `openNow`, `status` | `2dsphere` index on `location`; indexes on `businessId`, `locality`, `status` |
| `categories` | `slug`, `name`, `description`, `sortOrder`, `active` | Unique index on `slug` |
| `products` | `businessId`, `branchIds`, `title`, `description`, `price`, `currency`, `status` | Index on `businessId` |
| `offers` | `businessId`, `branchId`, `category`, `title`, `description`, `discountType`, `discountValue`, `terms`, `startAt`, `endAt`, `status`, `redemptionMethod`, `quantityCap`, `perUserLimit`, `redeemedCount` | Compound indexes `(status, endAt)`, `(businessId, status)`; text index on `title`, `description` |
| `videos` | `businessId`, `branchId`, `category`, `caption`, `hashtags`, `linkedOfferId`, `storageKey`, `videoUrl`, `posterUrl`, `mimeType`, `fileSizeBytes`, `durationSeconds`, `moderationStatus`, `publishedAt`, `viewCount` | Indexes on `businessId`, `moderationStatus`, `category` |
| `subscription_plans` | `planCode`, `displayName`, `priceInr`, `maxRadiusMeters`, `maxActiveOffers`, `maxVideosPerMonth`, `analyticsLevel`, `branchLimit`, `sponsoredEligible`, `active` | Unique index on `planCode` |
| `subscriptions` | `businessId`, `planCode`, `status`, `startsAt`, `endsAt`, `trialEndsAt`, `billingProviderRef`, `configurationSnapshot`, `invoices` | Unique index on `businessId` |
| `saved_items` | `userId`, `targetType`, `targetId`, `businessId`, `createdAt` | Unique compound index `(userId, targetType, targetId)` |
| `redemptions` | `offerId`, `customerId`, `businessId`, `branchId`, `tokenHash`, `token`, `idempotencyKey`, `status`, `method`, `redeemedAt`, `expiresAt` | Unique index on `tokenHash`; unique compound `(offerId, customerId, idempotencyKey)`; compound `(offerId, customerId)` |
| `notifications` | `userId`, `title`, `body`, `type`, `read`, `createdAt` | Index on `userId` |
| `analytics_events` | `eventType`, `businessId`, `branchId`, `campaignId`, `pseudonymousActorId`, `coarseGeoCell`, `occurredAt` | Compound index `(businessId, occurredAt)` |
| `reports` | `reporterUserId`, `targetType`, `targetId`, `reason`, `details`, `status`, `moderatorNote`, `reportedAt` | Index on `status` |
| `audit_logs` | `actorId`, `actorRole`, `action`, `targetType`, `targetId`, `summary`, `occurredAt` | Index on `occurredAt` |
| `refresh_tokens` | `tokenHash`, `userId`, `familyId`, `revoked`, `used`, `expiresAt` | Unique index on `tokenHash`; TTL index on `expiresAt` (`expireAfter = "0s"`) |
| `password_reset_tokens` | `tokenHash`, `userId`, `used`, `expiresAt` | Unique index on `tokenHash`; TTL index on `expiresAt` (`expireAfter = "0s"`) |
