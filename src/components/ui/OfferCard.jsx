import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Bookmark, Clock, MapPin, Tag } from 'lucide-react';
import { formatDistance, formatExpiryCountdown } from '@/utils/format';
import { Button } from './Button';
import { SponsoredLabel, StatusBadge } from './StatusBadge';

export const OfferCard = ({ offer, saved = false, onToggleSave }) => {
  const expiry = formatExpiryCountdown(offer.endAt);
  const distanceText = formatDistance(offer.distanceMeters, offer.distanceLabel);
  const isPausedOrExpired = expiry.isExpired || offer.status === 'EXPIRED' || offer.status === 'PAUSED';

  return (
    <article className="surface-card overflow-hidden flex flex-col transition-shadow duration-150 hover:shadow-elevated">
      {/* Media header */}
      <div className="relative aspect-[16/10] bg-surface-muted overflow-hidden">
        {offer.imageUrl ? (
          <img
            src={offer.imageUrl}
            alt={`${offer.businessName} — ${offer.title}`}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-ink-muted px-4 text-center">
            {offer.businessName}
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-badge bg-[var(--color-discovery-bg)] text-[var(--color-discovery-ink)] text-xs font-bold tabular-nums shadow-sm">
            <Tag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{offer.discountLabel}</span>
          </span>
          {offer.sponsored ? <SponsoredLabel className="shadow-sm" /> : null}
        </div>

        {onToggleSave ? (
          <button
            type="button"
            onClick={() => onToggleSave(offer.id)}
            aria-label={saved ? `Remove ${offer.title} from saved` : `Save ${offer.title}`}
            aria-pressed={saved}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-surface/95 border border-border flex items-center justify-center text-ink hover:bg-surface transition-colors"
          >
            <Bookmark
              className={`w-4 h-4 ${saved ? 'fill-[var(--nearly-coral)] text-[var(--color-coral-ink)]' : ''}`}
              aria-hidden="true"
            />
          </button>
        ) : null}
      </div>

      {/* Card body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
            <Link
              to={`/businesses/${offer.businessId}`}
              className="inline-flex items-center gap-1 font-semibold text-ink hover:underline truncate"
            >
              <span className="truncate">{offer.businessName}</span>
              {offer.businessVerified ? (
                <BadgeCheck
                  className="w-3.5 h-3.5 text-[var(--color-teal-ink)] shrink-0"
                  aria-label="Verified business"
                />
              ) : null}
            </Link>
            <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{distanceText}</span>
            </span>
          </div>

          <h3 className="mt-1.5 text-base font-bold text-ink leading-snug line-clamp-2">
            {offer.title}
          </h3>
          <p className="mt-1 text-sm text-ink-muted line-clamp-2">{offer.description}</p>
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
          {isPausedOrExpired ? (
            <StatusBadge
              tone="danger"
              icon="clock"
              label={offer.status === 'PAUSED' ? 'Paused' : 'Expired'}
            />
          ) : (
            <span
              className={`inline-flex items-center gap-1 text-xs font-medium ${
                expiry.tone === 'warning' ? 'text-warning font-semibold' : 'text-ink-muted'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{expiry.label}</span>
            </span>
          )}

          <Link to={`/offers/${offer.id}`}>
            <Button variant={isPausedOrExpired ? 'outline' : 'primary'} size="sm">
              {isPausedOrExpired ? 'Details' : 'View Offer'}
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
};
