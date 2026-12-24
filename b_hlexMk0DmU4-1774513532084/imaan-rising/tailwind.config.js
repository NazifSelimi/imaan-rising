/**
 * Tailwind CSS Configuration for ImaanRising
 * 
 * Design System:
 * - Modern Minimal aesthetic with Islamic inspiration
 * - Primary: Deep forest green (representing growth, paradise)
 * - Secondary: Warm gold (representing enlightenment, guidance)
 * - Neutral: Warm creams and soft grays
 * - Accent: Teal for interactive elements
 * 
 * Color Palette Philosophy:
 * - Green represents Islam, growth, and Jannah (paradise)
 * - Gold represents divine light and precious knowledge
 * - Cream/white represents purity and peace
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Primary brand colors - Deep forest greens
        primary: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          200: '#A7F3D0',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065F46',
          900: '#064E3B',
          950: '#1B4332', // Main brand color - deep forest green
        },
        // Secondary - Warm gold tones
        secondary: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
          950: '#451A03',
        },
        // Accent - Teal for interactive elements
        accent: {
          50: '#F0FDFA',
          100: '#CCFBF1',
          200: '#99F6E4',
          300: '#5EEAD4',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
          700: '#0F766E',
          800: '#115E59',
          900: '#134E4A',
          950: '#042F2E',
        },
        // Neutral - Warm cream and gray tones
        cream: {
          50: '#FEFDFB',
          100: '#FDF8F3',
          200: '#F5EDE4',
          300: '#E8DED2',
          400: '#D4C5B5',
          500: '#B8A896',
        },
        // Background colors for light/dark mode
        background: {
          light: '#FEFDFB',
          dark: '#0D1F17',
        },
        surface: {
          light: '#FFFFFF',
          dark: '#1A2F23',
        },
        // Text colors
        text: {
          primary: '#1B4332',
          secondary: '#4A5568',
          muted: '#718096',
          inverse: '#FEFDFB',
        },
      },
      fontFamily: {
        // Arabic-friendly fonts
        sans: ['Inter', 'system-ui', 'sans-serif'],
        arabic: ['Amiri', 'Traditional Arabic', 'serif'],
        quran: ['KFGQPC Uthmanic Script HAFS', 'Amiri Quran', 'serif'],
      },
      fontSize: {
        // Quran-specific sizes for readability
        'quran-sm': ['18px', { lineHeight: '2.5' }],
        'quran-md': ['22px', { lineHeight: '2.5' }],
        'quran-lg': ['26px', { lineHeight: '2.5' }],
        'quran-xl': ['30px', { lineHeight: '2.5' }],
      },
      spacing: {
        // Islamic pattern spacing
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
      },
      borderRadius: {
        'islamic': '16px', // Softer corners for modern Islamic aesthetic
      },
      boxShadow: {
        'card': '0 2px 8px rgba(27, 67, 50, 0.08)',
        'card-hover': '0 4px 16px rgba(27, 67, 50, 0.12)',
      },
    },
  },
  plugins: [],
};
