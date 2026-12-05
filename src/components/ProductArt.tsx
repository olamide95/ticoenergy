import type { Category } from '@/lib/types';

/** Drawn product illustration for items without a photo. */
export function ProductArt({ category, className = '' }: { category: Category; className?: string }) {
  if (category === 'panels') {
    return (
      <svg viewBox="0 0 320 320" className={className} aria-hidden>
        <defs>
          <linearGradient id="pa-cell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#24408F" /><stop offset=".55" stopColor="#0F1F55" /><stop offset="1" stopColor="#1B3480" /></linearGradient>
          <linearGradient id="pa-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".28" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        </defs>
        <ellipse cx="160" cy="292" rx="118" ry="10" fill="#0A1433" opacity=".12" />
        <g transform="translate(160 160) rotate(-8) skewX(-6)">
          <rect x="-82" y="-128" width="164" height="252" rx="6" fill="#C9D1E3" />
          <rect x="-77" y="-123" width="154" height="242" rx="3" fill="url(#pa-cell)" />
          {Array.from({ length: 6 }).map((_, r) =>
            Array.from({ length: 3 }).map((__, c) => (
              <rect key={`${r}-${c}`} x={-74 + c * 50.5} y={-120 + r * 39.6} width="47" height="36.5" fill="none" stroke="#5B79C9" strokeOpacity=".5" strokeWidth=".8" />
            )),
          )}
          <path d="M-77 -2h154" stroke="#C9D1E3" strokeWidth="2" />
          <rect x="-77" y="-123" width="154" height="242" fill="url(#pa-sheen)" opacity=".9" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 320" className={className} aria-hidden>
      <ellipse cx="160" cy="280" rx="110" ry="10" fill="#0A1433" opacity=".12" />
      <rect x="70" y="120" width="180" height="150" rx="14" fill="#fff" stroke="#0A1433" strokeOpacity=".12" />
      <rect x="70" y="120" width="180" height="34" rx="14" fill="#1537A6" />
      <circle cx="110" cy="205" r="20" fill="none" stroke="#FF6B1A" strokeWidth="6" />
      <path d="M150 190h70M150 205h52M150 220h62" stroke="#0A1433" strokeOpacity=".2" strokeWidth="6" strokeLinecap="round" />
      <path d="M130 120V96M190 120V86" stroke="#0A1433" strokeOpacity=".35" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
