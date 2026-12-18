import React from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Info,
  Megaphone,
  Sparkles,
  XCircle,
} from 'lucide-react';

const TONE_CLASSES = {
  success: 'bg-success-bg text-success border-[var(--color-success-border)]',
  warning: 'bg-warning-bg text-warning border-[var(--color-warning-border)]',
  danger: 'bg-danger-bg text-danger border-[var(--color-danger-border)]',
  info: 'bg-info-bg text-info border-[var(--color-info-border)]',
  discovery: 'bg-[var(--color-discovery-bg)] text-[var(--color-discovery-ink)] border-transparent',
  neutral: 'bg-surface-muted text-ink border-border',
};

const ICON_MAP = {
  verified: BadgeCheck,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
  clock: Clock,
  discovery: Sparkles,
  sponsored: Megaphone,
};

/**
 * Accessible status badge that always pairs color with text and an optional icon.
 */
export const StatusBadge = ({
  tone = 'neutral',
  label,
  icon,
  className = '',
}) => {
  const Icon = icon ? ICON_MAP[icon] : null;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-badge border text-xs font-semibold leading-tight ${TONE_CLASSES[tone]} ${className}`}
    >
      {Icon ? <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> : null}
      <span>{label}</span>
    </span>
  );
};

export const SponsoredLabel = ({ className = '' }) => (
  <StatusBadge tone="neutral" icon="sponsored" label="Sponsored" className={className} />
);
