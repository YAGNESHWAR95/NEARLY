import React from 'react';
import { AlertCircle, MapPinOff, SearchX, WifiOff } from 'lucide-react';
import { Button } from './Button';

export const SkeletonCard = ({ variant = 'offer' }) => {
  if (variant === 'row') {
    return (
      <div
        className="surface-card p-4 animate-pulse flex items-center justify-between gap-4"
        aria-hidden="true"
      >
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-surface-muted rounded w-1/3" />
          <div className="h-3 bg-surface-muted rounded w-1/2" />
        </div>
        <div className="h-8 bg-surface-muted rounded-control w-20" />
      </div>
    );
  }

  return (
    <div className="surface-card overflow-hidden animate-pulse" aria-hidden="true">
      <div className={variant === 'video' ? 'aspect-[9/14] bg-surface-muted' : 'aspect-[16/10] bg-surface-muted'} />
      <div className="p-4 space-y-2.5">
        <div className="h-3 bg-surface-muted rounded w-1/3" />
        <div className="h-5 bg-surface-muted rounded w-4/5" />
        <div className="h-3 bg-surface-muted rounded w-2/3" />
        <div className="pt-2 flex justify-between items-center">
          <div className="h-4 bg-surface-muted rounded w-16" />
          <div className="h-9 bg-surface-muted rounded-control w-24" />
        </div>
      </div>
    </div>
  );
};

export const EmptyState = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}) => (
  <div className="surface-card p-8 text-center flex flex-col items-center justify-center max-w-md mx-auto">
    <div className="w-12 h-12 rounded-card bg-surface-muted flex items-center justify-center text-ink mb-4">
      {icon ?? <SearchX className="w-6 h-6" aria-hidden="true" />}
    </div>
    <h3 className="text-lg font-bold text-ink">{title}</h3>
    <p className="text-sm text-ink-muted mt-1.5">{description}</p>
    {actionLabel && onAction ? (
      <Button variant="primary" className="mt-5" onClick={onAction}>
        {actionLabel}
      </Button>
    ) : null}
  </div>
);

export const ErrorState = ({
  title = 'Something went wrong',
  message,
  onRetry,
}) => (
  <div
    role="alert"
    className="surface-card p-6 border-[var(--color-danger-border)] bg-danger-bg/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <h3 className="text-sm font-bold text-danger">{title}</h3>
        <p className="text-sm text-ink mt-0.5">{message}</p>
      </div>
    </div>
    {onRetry ? (
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    ) : null}
  </div>
);

export const OfflineBanner = ({ onRetry }) => (
  <div
    role="status"
    className="bg-warning-bg border-b border-[var(--color-warning-border)] px-4 py-2.5 text-warning text-xs sm:text-sm"
  >
    <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 font-medium">
        <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>You appear to be offline or the API server is unreachable.</span>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="underline font-semibold hover:opacity-80"
        >
          Retry
        </button>
      ) : null}
    </div>
  </div>
);

export const PermissionDeniedBanner = ({ areaLabel, onChooseManual }) => (
  <div className="surface-card p-4 bg-info-bg/60 border-[var(--color-info-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
    <div className="flex items-start gap-3">
      <MapPinOff className="w-5 h-5 text-info shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-ink">
          Location access is off — browsing {areaLabel} manually
        </p>
        <p className="text-xs text-ink-muted">
          You can pick any neighborhood or city area without sharing device GPS.
        </p>
      </div>
    </div>
    <Button variant="outline" size="sm" onClick={onChooseManual}>
      Change area
    </Button>
  </div>
);
