package com.nearly.subscription;

public enum SubscriptionStatus {
    PENDING,
    TRIALING,
    ACTIVE,
    PAST_DUE,
    GRACE_PERIOD,
    SUSPENDED,
    CANCELLED,
    EXPIRED;

    public boolean allowsDiscoveryEligibility() {
        return this == TRIALING || this == ACTIVE || this == GRACE_PERIOD;
    }
}
