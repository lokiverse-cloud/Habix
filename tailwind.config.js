/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        appleBg: '#FFFFFF',
        appleSecondaryBg: '#F5F5F7',
        appleTextPrimary: '#1D1D1F',
        appleTextSecondary: '#6E6E73',
        appleGreen: '#34C759',
        appleGreenHover: '#30B955',
        appleRed: '#FF3B30',
        appleBorder: '#E5E5EA',
        appleGlass: 'rgba(255, 255, 255, 0.75)',
        appleGlassDark: 'rgba(30, 30, 32, 0.85)',
        // Dark Mode tokens
        darkBg: '#0B0B0C',
        darkSecondaryBg: '#161617',
        darkCard: '#1E1E20',
        darkTextPrimary: '#FFFFFF',
        darkTextSecondary: '#A1A1AA',
        darkBorder: '#2C2C2E',
        habixPrimary: {
          50: '#F2FDF5',
          100: '#E2FBE9',
          200: '#C5F7D3',
          300: '#95EEAE',
          400: '#5FDF82',
          500: '#34C759', // Apple System Green
          600: '#30B955', // Hover Green
          700: '#269443',
          800: '#217537',
          900: '#1C6130',
        },
        habixBg: '#FFFFFF',
        habixSecondaryBg: '#F5F5F7',
        habixDark: '#1D1D1F',
        habixTextSec: '#6E6E73',
        habixSurface: '#FFFFFF',
        habixGlass: 'rgba(255, 255, 255, 0.75)',
        habixBorder: '#E5E5EA',
      },
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Plus Jakarta Sans"',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.04), 0 1px 2px 0 rgba(0, 0, 0, 0.02)',
        'glass-hover': '0 12px 40px 0 rgba(0, 0, 0, 0.08), 0 2px 4px 0 rgba(0, 0, 0, 0.03)',
        'apple-card': '0 4px 24px -2px rgba(0, 0, 0, 0.04), 0 1px 2px 0 rgba(0, 0, 0, 0.02)',
        'apple-dark-card': '0 4px 24px -2px rgba(0, 0, 0, 0.4), 0 1px 2px 0 rgba(0, 0, 0, 0.2)',
        'apple-button': '0 4px 14px 0 rgba(52, 199, 89, 0.35)',
        'apple-button-hover': '0 6px 20px 0 rgba(52, 199, 89, 0.45)',
        'glow': '0 0 30px -5px rgba(52, 199, 89, 0.3)',
      },
      borderRadius: {
        'apple': '16px',
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}


