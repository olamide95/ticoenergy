export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <defs>
        <radialGradient id="lg-g" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#3B63E0" />
          <stop offset="1" stopColor="#0C2378" />
        </radialGradient>
      </defs>
      <circle cx="22" cy="26" r="19" fill="url(#lg-g)" />
      <g fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1.1">
        <ellipse cx="22" cy="26" rx="8" ry="19" />
        <path d="M3 26h38M6 16.5h32M6 35.5h32" />
      </g>
      <path d="M24.5 15 17 28h6l-2.5 10L29 24h-6l1.5-9z" fill="#fff" />
      <path d="M33 4c7 0 11 4 11 10-6 1-11-2-11-10z" fill="#2E9E4F" />
      <path d="M33.5 13.5c2.2-3 4.8-5.2 8-6.6" stroke="#fff" strokeWidth="1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className={`block text-[22px] font-black tracking-tight ${light ? 'text-white' : 'text-tico'}`} style={{ fontStretch: '125%' }}>
          TICO
        </span>
        <span className={`block text-[10.5px] font-bold ${light ? 'text-white/70' : 'text-tico/80'}`} style={{ fontStretch: '115%', letterSpacing: '0.04em' }}>
          ENERGY LIMITED
        </span>
      </span>
    </span>
  );
}
