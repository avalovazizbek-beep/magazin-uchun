/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary:  { DEFAULT: '#7C3AED', light: '#A855F7', dark: '#6D28D9' },
        cyan:     { DEFAULT: '#06B6D4', dark: '#0891B2' },
        success:  '#10B981',
        warning:  '#F59E0B',
        danger:   '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        blink:      'blink 1.5s step-start infinite',
        fadeInUp:   'fadeInUp 0.4s ease both',
        shimmer:    'shimmer 2s infinite linear',
        'pulse-glow': 'pulse-glow 2s infinite',
        orbFloat:   'orbFloat 12s ease-in-out infinite',
      },
      keyframes: {
        blink:       { '0%,100%': { opacity: '1' }, '50%': { opacity: '0' } },
        fadeInUp:    { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        shimmer:     { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
        'pulse-glow':{ '0%,100%': { boxShadow: '0 0 0 0 rgba(124,58,237,0.4)' }, '50%': { boxShadow: '0 0 0 8px rgba(124,58,237,0)' } },
        orbFloat:    { '0%,100%': { transform: 'translate(0,0) scale(1)' }, '50%': { transform: 'translate(-40px,60px) scale(1.1)' } },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':  'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      boxShadow: {
        'glow-purple': '0 0 30px rgba(124,58,237,0.35)',
        'glow-cyan':   '0 0 30px rgba(6,182,212,0.35)',
        'glow-sm':     '0 0 15px rgba(124,58,237,0.2)',
      },
    },
  },
  plugins: [],
};
