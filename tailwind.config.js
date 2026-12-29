/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        grimoire: ['var(--font-serif)'],
        serif: ['var(--font-serif)'],
        crest: ['var(--font-display)'],
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      fontSize: {
        xs: ['0.875rem', { lineHeight: '1.5' }],
        sm: ['1rem', { lineHeight: '1.65' }],
        base: ['1.0625rem', { lineHeight: '1.65' }],
        lg: ['1.25rem', { lineHeight: '1.42' }],
        xl: ['1.4375rem', { lineHeight: '1.32' }],
        '2xl': ['1.75rem', { lineHeight: '1.24' }],
        '3xl': ['2.125rem', { lineHeight: '1.16' }],
      },
      lineHeight: {
        relaxed: '1.65',
      },
    },
  },
  plugins: [],
};
