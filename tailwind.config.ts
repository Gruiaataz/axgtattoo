import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#080808', coal: '#0b0b0b' },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        glow: {
          '0%,100%': { transform: 'translate(-10%,0) scale(1)', opacity: '0.35' },
          '50%': { transform: 'translate(10%,-6%) scale(1.2)', opacity: '0.6' },
        },
        scrolldot: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(300%)' } },
      },
      animation: {
        marquee: 'marquee 38s linear infinite',
        glow: 'glow 14s ease-in-out infinite',
        scrolldot: 'scrolldot 2s cubic-bezier(.65,0,.35,1) infinite',
      },
    },
  },
  plugins: [],
};
export default config;
