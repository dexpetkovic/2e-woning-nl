/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Neutral palette modelled on Apple's web surfaces. The token names are kept so
        // existing utility classes across all pages pick up the new values.
        appleGray: {
          50: '#F5F5F7',
          100: '#E8E8ED',
          200: '#D2D2D7',
          300: '#C7C7CC',
          400: '#A1A1A6',
          500: '#6E6E73',
          600: '#515154',
          700: '#424245',
          800: '#2D2D2F',
          900: '#1D1D1F',
        },
        accent: {
          50: '#F0F6FE',
          100: '#DCEBFC',
          200: '#B4D4F8',
          300: '#7EB5F2',
          400: '#3D8EEA',
          500: '#0071E3',
          600: '#0062C4',
          700: '#004E9E',
        },
        good: '#1D8A4E',
        warn: '#B25E09',
      },
      fontFamily: {
        sans: [
          '-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'Helvetica Neue', 'Inter',
          'Segoe UI', 'Roboto', 'Arial', 'sans-serif',
        ],
        display: [
          '-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Helvetica Neue', 'Inter',
          'Segoe UI', 'Roboto', 'Arial', 'sans-serif',
        ],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      letterSpacing: {
        'display': '-0.025em',
        'display-tight': '-0.035em',
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
        'full': '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(0,0,0,0.06)',
        DEFAULT: '0 2px 12px rgba(0,0,0,0.06)',
        lg: '0 8px 30px rgba(0,0,0,0.08)',
        card: '0 4px 24px rgba(0,0,0,0.06)',
      },
      keyframes: {
        'source-popover': {
          from: { opacity: '0', transform: 'scale(0.96)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        'source-popover': 'source-popover 160ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
      backdropBlur: {
        xs: '4px',
        sm: '8px',
        md: '16px',
      },
    },
  },
  plugins: [],
}
