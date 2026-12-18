package com.nearly.user;

public enum UserRole {
    CUSTOMER,
    MERCHANT_OWNER,
    MERCHANT_STAFF,
    MODERATOR,
    ADMIN;

    public boolean isMerchantRole() {
        return this == MERCHANT_OWNER || this == MERCHANT_STAFF;
    }

    public boolean isAdminRole() {
        return this == ADMIN || this == MODERATOR;
    }
}
