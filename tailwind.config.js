/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      // Storefront redesign tokens (docs/STOREFRONT_PLAN.md §4.1).
      fontFamily: {
        display: ['Anton', 'Impact', '"Arial Narrow"', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        sans: ['"Schibsted Grotesk Variable"', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      fontSize: {
        // Fluid: scales with the screen instead of jumping at breakpoints.
        display: ['clamp(3.5rem, 13vw, 12rem)', { lineHeight: '0.86', letterSpacing: '-0.005em' }],
        h1: ['clamp(2.75rem, 8vw, 7rem)', { lineHeight: '0.9' }],
        h2: ['clamp(2.25rem, 5.5vw, 4.5rem)', { lineHeight: '0.92' }],
        h3: ['clamp(1.5rem, 3vw, 2.25rem)', { lineHeight: '1' }],
        label: ['0.75rem', { lineHeight: '1.25', letterSpacing: '0.04em' }],
      },
      spacing: {
        gutter: 'var(--gutter)',
        section: 'var(--section)',
        tap: '2.75rem', // 44px minimum touch target
      },
      maxWidth: {
        site: '100rem',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(.19, 1, .22, 1)',
        jitter: 'cubic-bezier(.5, 0, 0, 1)',
      },
      // Three colours only: black, white and sand (docs/STOREFRONT_PLAN.md §2).
      // Black, white and the greys between them are CSS variables (src/index.css),
      // so dark mode swaps them in one place. The dashboard and Studio pin the
      // old warm values with the `theme-locked` class.
      colors: {
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        canvas: 'rgb(var(--c-canvas) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        photo: 'rgb(var(--c-photo) / <alpha-value>)', // behind product photos while they load
        white: 'rgb(var(--c-white) / <alpha-value>)',
        black: 'rgb(var(--c-black) / <alpha-value>)',
        // Sand (values in src/index.css).
        // Text, borders and icons use --c-accent-text, which can differ from
        // the fill when a colour is too light or dark to read as text.
        accent: { DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)', hover: 'rgb(var(--c-accent-hover) / <alpha-value>)' },
        // The fill colour as text, for words over photos (the hero headline).
        'accent-bright': 'rgb(var(--c-accent) / <alpha-value>)',
        // Fixed, for text over photos: the same in both themes.
        always: { white: '#FFFFFF', black: '#0A0A0A' },
        // A saved favourite's heart: red in both themes.
        heart: '#E5383B',
        'on-accent': 'rgb(var(--c-on-accent) / <alpha-value>)', // text on sand: black
        gray: {
          50: 'rgb(var(--c-gray-50) / <alpha-value>)',
          100: 'rgb(var(--c-gray-100) / <alpha-value>)',
          200: 'rgb(var(--c-gray-200) / <alpha-value>)',
          300: 'rgb(var(--c-gray-300) / <alpha-value>)',
          400: 'rgb(var(--c-gray-400) / <alpha-value>)',
          500: 'rgb(var(--c-gray-500) / <alpha-value>)',
          600: 'rgb(var(--c-gray-600) / <alpha-value>)',
          700: 'rgb(var(--c-gray-700) / <alpha-value>)',
          800: 'rgb(var(--c-gray-800) / <alpha-value>)',
          900: 'rgb(var(--c-gray-900) / <alpha-value>)',
          950: 'rgb(var(--c-gray-950) / <alpha-value>)',
        },
        // Older pages and the dashboard; replaced page by page.
        orange: {
          50: '#FFF8F3',
          100: '#FFF1E8',
          200: '#FFDCC6',
          300: '#FFBF98',
          400: '#F79A62',
          500: '#E8743B',
          600: '#CF5C25',
          700: '#A8461A',
          800: '#7C3313',
          900: '#4D200C',
          950: '#2E1307',
        },
        green: {
          50: '#F4FAF5',
          100: '#E9F5EA',
          200: '#CFE8D2',
          300: '#A9D3AE',
          400: '#7CB886',
          500: '#4F9A5E',
          600: '#3D7F4B',
          700: '#2F633B',
          800: '#22472B',
          900: '#162E1C',
          950: '#0E1E12',
        },
      },
      // Text, borders, icon fills and carets in the accent use the readable shade.
      textColor: { accent: { DEFAULT: 'rgb(var(--c-accent-text) / <alpha-value>)', hover: 'rgb(var(--c-accent-text) / <alpha-value>)' } },
      borderColor: { accent: { DEFAULT: 'rgb(var(--c-accent-text) / <alpha-value>)', hover: 'rgb(var(--c-accent-text) / <alpha-value>)' } },
      fill: { accent: 'rgb(var(--c-accent-text) / <alpha-value>)' },
      caretColor: { accent: 'rgb(var(--c-accent-text) / <alpha-value>)' },
      keyframes: {
        'marquee-rtl': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'marquee-ltr': { from: { transform: 'translateX(-50%)' }, to: { transform: 'translateX(0)' } },
        'wall-up': { from: { transform: 'translateY(0)' }, to: { transform: 'translateY(-50%)' } },
        'wall-down': { from: { transform: 'translateY(-50%)' }, to: { transform: 'translateY(0)' } },
        sparkle: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '25%': { transform: 'scale(1.3)', opacity: '0.6' },
          '50%': { transform: 'scale(0.9)', opacity: '0.8' },
          '75%': { transform: 'scale(1.1)', opacity: '0.7' },
        },
      },
      animation: {
        'marquee-rtl': 'marquee-rtl var(--marquee-duration, 30s) linear infinite',
        'marquee-ltr': 'marquee-ltr var(--marquee-duration, 30s) linear infinite',
        'wall-up': 'wall-up var(--wall-duration, 60s) linear infinite',
        'wall-down': 'wall-down var(--wall-duration, 60s) linear infinite',
        sparkle: 'sparkle 0.8s ease-in-out',
      },
    },
  },
  plugins: [],
}

