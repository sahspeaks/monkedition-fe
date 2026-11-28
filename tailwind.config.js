/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Storefront redesign tokens (docs/STOREFRONT_PLAN.md §4.1). The orange,
      // green and gray scales below stay for the dashboard and older pages.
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
      colors: {
        paper: '#FCFAF7',
        ink: '#161412',
        muted: '#6B645C',
        line: '#DDD5CA',
        photo: '#E7E6E3', // Studio render backdrop, so photos blend into the tile
        accent: { DEFAULT: '#FE4F02', hover: '#E04400', soft: '#FFE4D4' },
        tag: { green: '#79FBA1', pink: '#F7A4D4', blue: '#5C8AFD' },
        canvas: '#F8F4EE',
        black: '#2A2420',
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
        // shifted one step from the theme file so text-gray-500 stays readable as muted text
        gray: {
          50: '#FBF9F5',
          100: '#F1ECE4',
          200: '#E4DED4',
          300: '#CFC7BB',
          400: '#A89F93',
          500: '#635B52',
          600: '#635B52',
          700: '#433D36',
          800: '#2A2420',
          900: '#2A2420',
          950: '#1C1815',
        },
      },
      keyframes: {
        'marquee-rtl': { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'marquee-ltr': { from: { transform: 'translateX(-50%)' }, to: { transform: 'translateX(0)' } },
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
        sparkle: 'sparkle 0.8s ease-in-out',
      },
    },
  },
  plugins: [],
}

