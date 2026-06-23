/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
        display: ['Playfair Display', 'serif'],
      },
      colors: {
        brand: {
          300: '#E8D5B0', // light gold
          400: '#D4B886', // gold accent
          500: '#C2A578',
          600: '#A88D60',
        },
        surface: {
          50:  '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          700: '#2A2A2A',
          800: '#1A1A1A',
          850: '#141414',
          900: '#0F0F0F',
          950: '#0A0A0A', // pitch black background
        },
      },
      backgroundImage: {
        'glass':      'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))',
        'brand-grad': 'linear-gradient(135deg, #c084fc, #818cf8)',
        'dark-grad':  'linear-gradient(180deg, #09090b, #18181b)',
      },
      boxShadow: {
        'glass':  '0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
        'brand':  '0 0 20px rgba(192, 132, 252, 0.3)',
        'glow':   '0 0 40px rgba(192, 132, 252, 0.15)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'fade-in':        'fadeIn 0.3s ease',
        'slide-up':       'slideUp 0.3s ease',
        'skeleton-pulse': 'skeletonPulse 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:        { from: { opacity: 0 },             to: { opacity: 1 } },
        slideUp:       { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        skeletonPulse: {
          '0%, 100%': { opacity: 1 },
          '50%':      { opacity: 0.4 },
        },
      },
    },
  },
  plugins: [],
};
