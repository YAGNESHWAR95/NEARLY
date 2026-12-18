package com.nearly.offer;

import com.nearly.realtime.NearlyWebSocketHandler;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Component
public class OfferExpiryScheduler {
    private final OfferRepository offerRepository;
    private final NearlyWebSocketHandler webSocketHandler;

    public OfferExpiryScheduler(OfferRepository offerRepository, NearlyWebSocketHandler webSocketHandler) {
        this.offerRepository = offerRepository;
        this.webSocketHandler = webSocketHandler;
    }

    @Scheduled(fixedDelay = 60_000)
    public void expirePastDueOffers() {
        Instant now = Instant.now();
        List<OfferDocument> expiredOffers = offerRepository.findByStatusAndEndAtBefore(OfferStatus.PUBLISHED, now);
        for (OfferDocument offer : expiredOffers) {
            offer.setStatus(OfferStatus.EXPIRED);
            offerRepository.save(offer);
            webSocketHandler.publishEvent(
                    "offer.expired",
                    offer.getBusinessId(),
                    offer.getId(),
                    Map.of("status", OfferStatus.EXPIRED.name()),
                    false
            );
        }
    }
}
