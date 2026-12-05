/* A highway at dusk: all-in-one solar street lights switch on one after another. */
export function RoadScene() {
  const poles = Array.from({ length: 6 });
  return (
    <svg viewBox="0 0 640 420" className="block h-auto w-full" role="img" aria-label="Illustration of a road lit by solar street lights">
      <defs>
        <linearGradient id="rd-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1A52" /><stop offset=".7" stopColor="#3B3F8F" /><stop offset="1" stopColor="#F28B54" /></linearGradient>
        <linearGradient id="rd-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#262C4A" /><stop offset="1" stopColor="#0B1130" /></linearGradient>
        <radialGradient id="rd-pool"><stop offset="0" stopColor="#FFE6A3" stopOpacity=".55" /><stop offset="1" stopColor="#FFE6A3" stopOpacity="0" /></radialGradient>
        <linearGradient id="rd-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF0C2" stopOpacity=".6" /><stop offset="1" stopColor="#FFF0C2" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="640" height="420" fill="url(#rd-sky)" />
      <circle cx="520" cy="196" r="34" fill="#FFB36B" opacity=".9" />
      {/* Aso Rock silhouette */}
      <path d="M300 214c26-44 74-70 130-74 60-4 116 18 150 74z" fill="#1C2260" />
      <path d="M0 214h640v8H0z" fill="#141A4D" />
      {/* ground */}
      <path d="M0 220h640v200H0z" fill="#10163F" />
      {/* road in perspective */}
      <path d="M300 220h40l300 200H0z" fill="url(#rd-road)" />
      <path d="M318 222h4l20 198h-44z" fill="none" />
      {Array.from({ length: 9 }).map((_, i) => {
        const t = i / 9, y = 224 + t * t * 196, h = 3 + t * 16, w = 1 + t * 6;
        return <rect key={i} x={320 - w / 2} y={y} width={w} height={h} fill="#E9EDF7" opacity={0.75} />;
      })}
      {/* poles on both sides, back to front */}
      {poles.map((_, i) => {
        const t = (i + 1) / poles.length;           // 0 far … 1 near
        const s = 0.16 + t * t * 0.62;              // scale
        const y = 220 + t * t * 196;                // ground line
        const offset = 26 + t * t * 230;
        return [-1, 1].map(side => {
          const x = 320 + side * offset;
          const delay = `${(poles.length - i) * 0.35 + (side > 0 ? 0.15 : 0)}s`;
          return (
            <g key={`${i}${side}`} transform={`translate(${x} ${y}) scale(${side * s} ${s})`}>
              <ellipse cx={-40} cy="0" rx="70" ry="14" fill="url(#rd-pool)" className="lamp" style={{ animationDelay: delay }} />
              <path d="M-50 -150 L-82 0 H-2 Z" fill="url(#rd-cone)" className="lamp" style={{ animationDelay: delay }} />
              <rect x="-3" y="-160" width="6" height="160" fill="#9AA3BF" />
              <rect x="-58" y="-166" width="58" height="10" rx="2" fill="#E5E9F4" transform="rotate(-8 0 -160)" />
              <rect x="-56" y="-158" width="40" height="4" fill="#FFF3CC" className="lamp" style={{ animationDelay: delay }} transform="rotate(-8 0 -160)" />
            </g>
          );
        });
      })}
    </svg>
  );
}
