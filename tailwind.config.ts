import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0A1433',
        tico: { DEFAULT: '#1537A6', deep: '#0C2378', night: '#060E2B', sky: '#E9EEFF', mist: '#F3F5FC' },
        flare: { DEFAULT: '#FF6B1A', soft: '#FFE4D3' },
        leaf: '#2E9E4F',
        paper: '#FBFBF8',
        line: 'rgba(10,20,51,0.10)',
      },
      fontFamily: {
        sans: ['"Archivo Variable"', 'Archivo', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      maxWidth: { site: '1240px' },
      boxShadow: {
        plate: '0 1px 0 rgba(255,255,255,.9) inset, 0 1px 2px rgba(10,20,51,.06), 0 12px 32px -12px rgba(10,20,51,.18)',
        lift: '0 30px 60px -20px rgba(12,35,120,.35)',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        flow: { to: { strokeDashoffset: '-40' } },
      },
      animation: { marquee: 'marquee 40s linear infinite', flow: 'flow 1.2s linear infinite' },
    },
  },
  plugins: [],
};
export default config;
