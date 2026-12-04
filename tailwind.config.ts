import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        abyss: '#03202E',   // deepest navy
        brand: '#063F5A',   // primary background
        ocean: '#0E7692',   // primary action
        mint: '#82C8B5',    // accent
        ink: '#0A0F14',     // text
        mist: '#F3F7F9',
        line: '#E2EAEE',
        amber: '#F2A65A',
        coral: '#E4572E',
        slate: '#9FB3BF',
      },
      fontFamily: {
        display: ['Outfit', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: { card: '0 1px 2px rgba(3,32,46,.06), 0 8px 24px -12px rgba(3,32,46,.18)' },
    },
  },
  plugins: [],
};
export default config;
