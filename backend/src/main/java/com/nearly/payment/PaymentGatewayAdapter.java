package com.nearly.payment;

import com.nearly.subscription.PlanCode;

public interface PaymentGatewayAdapter {
    PaymentResult processCheckout(String businessId, PlanCode planCode, String billingPeriod, int serverComputedAmountInr);

    record PaymentResult(boolean succeeded, String providerRef, String message) {}
}
