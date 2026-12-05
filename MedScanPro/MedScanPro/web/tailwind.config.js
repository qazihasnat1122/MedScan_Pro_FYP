/** @type {import('tailwindcss').Config} */
// MedScan Pro design tokens (W7.6)
// Legacy token names (marketGreen, medicalBlue, charcoal, portalBg ...) are kept
// and re-mapped so every existing page inherits the new palette consistently.
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '"Plus Jakarta Sans"', '"Segoe UI"', 'system-ui', '-apple-system', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        // --- New brand palette (W7.7 Editorial Pharmaceutical Luxury) ---
        // --- Authentic MedScan Pro Mobile Palette ---
        brand: {
          DEFAULT: '#075A70',
          dark: '#053D4C',
          light: '#08A7B5',
          soft: '#EBF7F9',
          border: '#D0E6E9',
        },
        forest: {
          DEFAULT: '#075A70',
          deep: '#053D4C',
          mid: '#075A70',
          surface: '#0B4859',
          tint: '#EBF7F9',
        },
        warmWhite: '#FAFAF7',
        warmStone: {
          DEFAULT: '#F4F4EE',
          50: '#FAFAF7',
          100: '#F4F4EE',
          200: '#E8E8DD',
          300: '#D5D5C6',
        },
        graphite: '#111827',
        navy: {
          DEFAULT: '#0F2530',
          900: '#07151C',
          800: '#0B202A',
          700: '#112F3D',
          600: '#183F51',
        },
        emerald: {
          DEFAULT: '#059669',
          light: '#10B981',
          dark: '#047857',
          mint: '#ECFDF5',
        },
        teal: {
          DEFAULT: '#075A70',
          deep: '#053D4C',
          accent: '#08A7B5',
          light: '#EBF7F9',
          bright: '#08A7B5',
        },
        mint: '#EBF7F9',
        offwhite: '#F8FAFC',
        slateText: '#334155',

        // --- Legacy aliases (re-mapped to brand teal) ---
        marketGreen: {
          DEFAULT: '#075A70',
          dark: '#053D4C',
          light: '#EBF7F9',
        },
        medicalBlue: {
          DEFAULT: '#075A70',
          light: '#EBF7F9',
        },
        charcoal: {
          DEFAULT: '#0F2530',
          light: '#1E293B',
        },
        portalBg: '#F8FAFC',
        secondaryText: '#475569',
        portalBorder: '#E2E8F0',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(11,23,42,0.04), 0 8px 24px -12px rgba(11,23,42,0.12)',
        lift: '0 2px 4px rgba(11,23,42,0.05), 0 18px 40px -16px rgba(11,23,42,0.22)',
        glow: '0 0 0 1px rgba(45,212,191,0.25), 0 12px 48px -12px rgba(45,212,191,0.45)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0) rotate(var(--r, -18deg))' },
          '50%': { transform: 'translateY(-14px) rotate(var(--r, -18deg))' },
        },
        scan: {
          '0%': { transform: 'translateY(0)', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '1' },
          '100%': { transform: 'translateY(100%)', opacity: '0' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
        'grid-drift': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '48px 48px' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both',
        float: 'float 7s ease-in-out infinite',
        'float-slow': 'float 10s ease-in-out infinite',
        scan: 'scan 3.4s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.4s ease-out infinite',
        'grid-drift': 'grid-drift 18s linear infinite',
      },
    },
  },
  plugins: [],
};
