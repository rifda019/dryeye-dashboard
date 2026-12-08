/** @type {import('tailwindcss').Config} */
const c = (v) => `rgb(var(--${v}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'] },
      colors: {
        bg: c('bg'), surface: c('surface'), soft: c('soft'), ink: c('ink'), muted: c('muted'), line: c('line'),
        primary: c('primary'), sky: c('sky'), mint: c('mint'), amber: c('amber'), rose: c('rose'), violet: c('violet'),
      },
      boxShadow: {
        card: '0 1px 2px rgb(30 41 59 / 0.03), 0 8px 30px rgb(30 41 59 / 0.05)',
        pill: '0 12px 36px -10px rgb(99 102 241 / 0.25)',
        glow: '0 10px 30px -8px rgb(99 102 241 / 0.55)',
      },
      borderRadius: { '4xl': '2rem' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-4px)' } },
      },
      animation: { shimmer: 'shimmer 1.6s infinite', floaty: 'floaty 4s ease-in-out infinite' },
    },
  },
  plugins: [],
}
