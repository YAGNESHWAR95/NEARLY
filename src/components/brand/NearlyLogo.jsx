import React from 'react';

/**
 * NEARLY Brand Symbol: minimal location pin with an optically centered play-triangle cutout.
 * Remains clear at 16-24px and works in full brand colors or monochrome.
 */
export const NearlyMark = ({
  size = 32,
  tone = 'brand',
  appIcon = false,
  className = '',
  title,
}) => {
  const isMonoDark = tone === 'mono-dark';
  const isMonoLight = tone === 'mono-light';

  const pinFill = isMonoDark
    ? 'var(--nearly-midnight)'
    : isMonoLight
      ? 'var(--nearly-white)'
      : 'var(--nearly-coral)';

  const cutoutFill = isMonoDark
    ? 'var(--nearly-white)'
    : isMonoLight
      ? 'var(--nearly-midnight)'
      : 'var(--nearly-midnight)';

  const showSvgLabel = Boolean(title) && !appIcon;

  const pinSvg = (
    <svg
      width={appIcon ? Math.round(size * 0.72) : size}
      height={appIcon ? Math.round(size * 0.72) : size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={showSvgLabel ? 'img' : undefined}
      aria-label={showSvgLabel ? title : undefined}
      aria-hidden={showSvgLabel ? undefined : true}
      className={appIcon ? '' : className}
    >
      {showSvgLabel ? <title>{title}</title> : null}
      <path
        d="M24 4C14.6112 4 7 11.5396 7 20.8395C7 31.6565 20.1391 41.7323 22.9465 43.7644C23.5759 44.2199 24.4241 44.2199 25.0535 43.7644C27.8609 41.7323 41 31.6565 41 20.8395C41 11.5396 33.3888 4 24 4Z"
        fill={pinFill}
      />
      <path
        d="M19.75 15.1C19.75 14.1225 20.8117 13.5149 21.6548 14.0091L31.3924 19.7159C32.2256 20.2042 32.2256 21.409 31.3924 21.8973L21.6548 27.6041C20.8117 28.0983 19.75 27.4907 19.75 26.5132V15.1Z"
        fill={cutoutFill}
      />
    </svg>
  );

  if (!appIcon) {
    return pinSvg;
  }

  const iconBg = isMonoDark ? 'var(--nearly-white)' : 'var(--nearly-midnight)';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-[22%] shrink-0 ${
        isMonoDark ? 'border border-[var(--nearly-midnight)]/15' : ''
      } ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: iconBg,
      }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {pinSvg}
    </span>
  );
};

const SIZE_MAP = {
  sm: { mark: 26, wordmark: 'text-lg', tagline: 'text-[10px]' },
  md: { mark: 32, wordmark: 'text-xl', tagline: 'text-[11px]' },
  lg: { mark: 44, wordmark: 'text-3xl', tagline: 'text-xs' },
};

/**
 * NEARLY Primary Brand Lockup.
 * Supports horizontal, stacked, symbol-only, monochrome-dark, and monochrome-light variants.
 */
export const NearlyLogo = ({
  variant = 'horizontal',
  tone = 'brand',
  size = 'md',
  showTagline = false,
  appIcon = false,
  className = '',
}) => {
  const dims = SIZE_MAP[size];

  if (variant === 'symbol') {
    return (
      <NearlyMark
        size={dims.mark}
        tone={tone}
        appIcon={appIcon}
        className={className}
        title="Nearly"
      />
    );
  }

  const textColor =
    tone === 'mono-light'
      ? 'text-[var(--nearly-white)]'
      : tone === 'mono-dark'
        ? 'text-[var(--nearly-midnight)]'
        : 'text-ink';

  const taglineColor =
    tone === 'mono-light'
      ? 'text-[var(--nearly-white)]/80'
      : tone === 'mono-dark'
        ? 'text-[var(--nearly-midnight)]/75'
        : 'text-ink-muted';

  const isStacked = variant === 'stacked';

  return (
    <span
      className={`inline-flex ${
        isStacked ? 'flex-col items-center text-center gap-2' : 'items-center gap-2.5'
      } select-none ${className}`}
      aria-label="Nearly — Discover, Explore, Save"
    >
      <NearlyMark size={dims.mark} tone={tone} appIcon={appIcon} />
      <span className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-tight ${dims.wordmark} ${textColor}`}>
          Nearly
        </span>
        {showTagline ? (
          <span
            className={`mt-1 font-medium tracking-[0.06em] uppercase ${dims.tagline} ${taglineColor}`}
          >
            Discover · Explore · Save
          </span>
        ) : null}
      </span>
    </span>
  );
};
