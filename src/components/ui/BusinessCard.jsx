import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Star } from 'lucide-react';
import { formatDistance } from '@/utils/format';
import { StatusBadge } from './StatusBadge';

export const BusinessCard = ({ business }) => {
  const primaryBranch = business.branches[0];
  const activeOffers = business.offers.filter((o) => o.status === 'PUBLISHED').length;

  return (
    <Link
      to={`/businesses/${business.id}`}
      className="surface-card overflow-hidden flex flex-col hover:shadow-elevated transition-shadow duration-150 group"
    >
      <div className="relative aspect-[16/9] bg-surface-muted overflow-hidden">
        {business.coverImageUrl ? (
          <img
            src={business.coverImageUrl}
            alt={business.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-ink-muted px-4 text-center">
            {business.name}
          </div>
        )}
        {primaryBranch ? (
          <div className="absolute bottom-3 left-3">
            <StatusBadge
              tone={primaryBranch.isOpenNow ? 'success' : 'neutral'}
              icon={primaryBranch.isOpenNow ? 'success' : 'clock'}
              label={primaryBranch.isOpenNow ? 'Open now' : 'Closed'}
            />
          </div>
        ) : null}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-ink flex items-center gap-1.5 truncate">
              <span className="truncate">{business.name}</span>
              {business.verificationStatus === 'VERIFIED' ? (
                <BadgeCheck
                  className="w-4 h-4 text-[var(--color-teal-ink)] shrink-0"
                  aria-label="Verified merchant"
                />
              ) : null}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums shrink-0">
              <Star className="w-3.5 h-3.5 fill-current text-[var(--nearly-coral)]" aria-hidden="true" />
              <span>{business.rating.toFixed(1)}</span>
            </span>
          </div>

          <p className="text-xs text-ink-muted mt-1 truncate">
            {business.categories.join(' · ')}
          </p>
          <p className="text-sm text-ink-muted mt-1.5 line-clamp-2">{business.description}</p>
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 text-ink-muted truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {primaryBranch
                ? `${primaryBranch.locality} · ${formatDistance(
                    primaryBranch.distanceMeters,
                    primaryBranch.distanceLabel,
                  )}`
                : 'Local business'}
            </span>
          </span>
          <span className="font-semibold text-[var(--color-coral-ink)] shrink-0 tabular-nums">
            {activeOffers} {activeOffers === 1 ? 'offer' : 'offers'}
          </span>
        </div>
      </div>
    </Link>
  );
};
