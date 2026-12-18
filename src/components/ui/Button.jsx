import React from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-action text-action-ink hover:bg-action-hover border border-transparent font-semibold',
  secondary:
    'bg-[var(--color-secondary-action)] text-[var(--color-secondary-action-ink)] hover:bg-[var(--color-secondary-action-hover)] border border-transparent font-semibold',
  outline:
    'bg-surface text-ink border border-[var(--color-border-strong)] hover:bg-surface-muted font-medium',
  ghost: 'bg-transparent text-ink hover:bg-surface-muted border border-transparent font-medium',
  danger:
    'bg-danger-bg text-danger border border-[var(--color-danger-border)] hover:opacity-90 font-semibold',
};

const SIZE_CLASSES = {
  sm: 'h-9 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-5 text-sm gap-2',
};

export const Button = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center rounded-control transition-colors duration-150 disabled:bg-[var(--color-disabled-bg)] disabled:text-[var(--color-disabled-text)] disabled:border-transparent disabled:cursor-not-allowed whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      ) : (
        leftIcon
      )}
      <span>{children}</span>
    </button>
  );
};
