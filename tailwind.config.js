/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        nearly: {
          midnight: 'var(--nearly-midnight)',
          coral: 'var(--nearly-coral)',
          'coral-ink': 'var(--color-coral-ink)',
          lime: 'var(--nearly-lime)',
          teal: 'var(--nearly-teal)',
          ivory: 'var(--nearly-ivory)',
          slate: 'var(--nearly-slate)',
          white: 'var(--nearly-white)',
        },
        canvas: 'var(--color-canvas)',
        surface: 'var(--color-surface)',
        'surface-elevated': 'var(--color-surface-elevated)',
        'surface-muted': 'var(--color-surface-muted)',
        ink: 'var(--color-text)',
        'ink-muted': 'var(--color-text-muted)',
        border: 'var(--color-border)',
        action: 'var(--color-primary-action)',
        'action-hover': 'var(--color-primary-action-hover)',
        'action-ink': 'var(--color-primary-action-ink)',
        success: 'var(--color-success)',
        'success-bg': 'var(--color-success-bg)',
        warning: 'var(--color-warning)',
        'warning-bg': 'var(--color-warning-bg)',
        danger: 'var(--color-danger)',
        'danger-bg': 'var(--color-danger-bg)',
        info: 'var(--color-info)',
        'info-bg': 'var(--color-info-bg)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        badge: 'var(--radius-badge)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
      },
    },
  },
  plugins: [],
};
