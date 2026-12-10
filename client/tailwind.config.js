/** @type {import('tailwindcss').Config} */
import plugin from 'tailwindcss/plugin';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        miku: {
          bg: 'var(--miku-bg)',
          card: 'var(--miku-card)',
          solid: 'var(--miku-card-solid)',
          elevated: 'var(--miku-card-elevated)',
          chip: 'var(--miku-chip)',
          code: 'var(--miku-code-bg)',
          secondary: 'var(--miku-secondary-container)',
          primary: 'var(--miku-primary)',
          brand: 'var(--miku-brand)',
          'on-primary': 'var(--miku-on-primary)',
          'primary-container': 'var(--miku-primary-container)',
          'on-primary-container': 'var(--miku-on-primary-container)',
          text: 'var(--miku-on-surface)',
          muted: 'var(--miku-on-surface-variant)',
          outline: 'var(--miku-outline)',
          border: 'var(--miku-border-subtle)',
          'border-strong': 'var(--miku-border-interactive)',
          mint: 'var(--miku-mint)',
          'mint-bg': 'var(--miku-mint-bg)',
          warning: 'var(--miku-warning)',
          'warning-bg': 'var(--miku-warning-bg)',
          error: 'var(--miku-error)',
          'error-bg': 'var(--miku-error-bg)',
          sky: 'var(--miku-sky)',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      }
    },
  },
  plugins: [
    plugin(function({ addVariant }) {
      addVariant('light', '&:where(.light, .light *)');
    })
  ],
};
