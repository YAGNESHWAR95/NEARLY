package com.nearly.payment;

import com.nearly.config.NearlyProperties;
import com.nearly.exception.ApiException;
import com.nearly.subscription.PlanCode;
import org.springframework.stereotype.Service;

import java.util.UUID;

/**
 * Payment adapter boundary.
 * Only permits sandbox/dev checkout when nearly.payment.mode=dev-adapter.
 * In production, real payment provider credentials and verified webhooks are required.
 */
@Service
public class ConfigurablePaymentAdapter implements PaymentGatewayAdapter {
    private final NearlyProperties properties;

    public ConfigurablePaymentAdapter(NearlyProperties properties) {
        this.properties = properties;
    }

    @Override
    public PaymentResult processCheckout(
            String businessId,
            PlanCode planCode,
            String billingPeriod,
            int serverComputedAmountInr
    ) {
        if (!"dev-adapter".equalsIgnoreCase(properties.payment().mode())) {
            throw ApiException.badRequest("PAYMENT_PROVIDER_UNCONFIGURED",
                    "Live payment gateway credentials are not configured. Cannot simulate real payment in production mode.");
        }
        return new PaymentResult(
                true,
                "dev_pay_" + UUID.randomUUID().toString().substring(0, 12),
                "Development sandbox checkout processed (" + serverComputedAmountInr + " INR)"
        );
    }
}
