'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Sun, Moon, Home, BatteryCharging, BatteryMedium, Radio } from 'lucide-react';

/* A day on an Abuja rooftop. Sun position, sky, solar output, home load and
   battery state are all driven by one value: the time of day (WAT). */

const SR = 6.4, SS = 18.75, PV_KW = 6.2, BATT_KWH = 15;
const gauss = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const pv = (t: number) => { const f = (t - SR) / (SS - SR); return f > 0 && f < 1 ? PV_KW * Math.sin(f * Math.PI) ** 1.3 : 0; };
const load = (t: number) => 0.55 + 1.5 * gauss(t, 20.3, 1.8) + 0.7 * gauss(t, 7, 0.9) + 0.6 * gauss(t, 13.5, 2.6);

function socCurve() {
  let soc = 0.6; const dt = 0.05; const pts: number[] = [];
  for (let day = 0; day < 3; day++) for (let t = 0; t < 24; t += dt) {
    soc = Math.min(1, Math.max(0.12, soc + ((pv(t) - load(t)) * dt) / BATT_KWH));
    if (day === 2) pts.push(soc);
  }
  return (t: number) => pts[Math.min(pts.length - 1, Math.max(0, Math.round(t / dt)))];
}

type RGB = [number, number, number];
const hex = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as RGB;
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };
const clamp = (x: number) => Math.min(1, Math.max(0, x));

function nowWAT() { const d = new Date(); return ((d.getUTCHours() + 1) % 24) + d.getUTCMinutes() / 60; }
const fmt = (t: number) => { const h = Math.floor(t) % 24, m = Math.floor((t % 1) * 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };

export function SunScene() {
  const soc = useMemo(socCurve, []);
  const [t, setT] = useState(9.5);
  const [live, setLive] = useState(true);
  const raf = useRef<number>();

  // Opening: sweep from dawn to the real Abuja time, then follow the clock.
  useEffect(() => {
    const target = nowWAT();
    const span = 7; // hours swept on load
    const start = performance.now(), dur = 2800;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setT(target); return; }
    const step = (n: number) => {
      const k = Math.min(1, (n - start) / dur); const e = 1 - (1 - k) ** 3;
      setT((target - span * (1 - e) + 24) % 24);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current!);
  }, []);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setT(nowWAT()), 30000);
    return () => clearInterval(id);
  }, [live]);

  const f = (t - SR) / (SS - SR);
  const day = f > 0 && f < 1;
  const elev = Math.sin(f * Math.PI);                // >0 day
  const light = clamp(elev * 1.6 + 0.15);              // 0 night … 1 noon
  const dusk = day ? clamp(1 - Math.abs(elev) * 3.2) : clamp(1 - Math.abs(elev) * 6);
  const dark = 1 - light;

  const P = pv(t), L = load(t), S = soc(t), net = P - L;
  const charging = net > 0.05 && S < 0.995;
  const lightsOn = dark > 0.45;

  const skyTop = mix(mix('#071233', '#5E86EE', light), '#3A4BA3', dusk * 0.5);
  const skyBot = mix(mix('#15275E', '#DCE6FF', light), '#FFB07A', dusk * 0.85);
  const rock = mix('#0E1A44', '#8C93A8', light);
  const rockShade = mix('#0A1336', '#6E768D', light);
  const ground = mix('#0B163B', '#D8D2BC', light);
  const ground2 = mix('#0E1A45', '#C4BE9E', light);
  const wall = mix('#1A2A62', '#FFFFFF', light);
  const wallSide = mix('#132050', '#E3E7F2', light);
  const win = lightsOn ? '#FFD27A' : mix('#2A3C7A', '#A9C1F2', light);

  const sunX = 70 + clamp(f) * 580, sunY = 340 - Math.max(elev, -0.1) * 255;
  const nf = (((t - SS + 24) % 24) / (24 - (SS - SR)));
  const moonX = 70 + nf * 580, moonY = 330 - Math.sin(nf * Math.PI) * 210;

  const w = (kw: number) => 1.5 + Math.min(4, kw * 0.9);

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-[28px] shadow-lift ring-1 ring-black/5">
        <svg viewBox="0 0 720 560" className="block h-auto w-full" role="img" aria-label={`Illustration of a solar-powered public health centre in Abuja at ${fmt(t)}`}>
          <defs>
            <linearGradient id="ss-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop} /><stop offset="1" stopColor={skyBot} /></linearGradient>
            <radialGradient id="ss-sun"><stop offset="0" stopColor="#FFF6D6" /><stop offset=".35" stopColor="#FFD166" stopOpacity=".9" /><stop offset="1" stopColor="#FF9A3C" stopOpacity="0" /></radialGradient>
            <linearGradient id="ss-cell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#2B4CB0" /><stop offset="1" stopColor="#0C1A4F" /></linearGradient>
            <linearGradient id="ss-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A8" stopOpacity=".75" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></linearGradient>
            <radialGradient id="ss-glow"><stop offset="0" stopColor="#FFD27A" stopOpacity=".55" /><stop offset="1" stopColor="#FFD27A" stopOpacity="0" /></radialGradient>
          </defs>

          <rect width="720" height="560" fill="url(#ss-sky)" />
          {/* stars */}
          <g fill="#fff" opacity={clamp(dark * 1.4 - 0.4)}>
            {[[60, 50], [140, 90], [220, 40], [310, 110], [400, 60], [470, 140], [560, 50], [650, 100], [680, 30], [100, 160], [520, 200], [260, 180], [600, 190], [30, 230]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.7} opacity={0.5 + (i % 4) * 0.15} />
            ))}
          </g>
          {/* sun & moon */}
          {f > -0.06 && f < 1.06 && (
            <g transform={`translate(${sunX} ${sunY})`}>
              <circle r="95" fill="url(#ss-sun)" opacity={0.9} />
              <circle r="24" fill="#FFF3C4" />
            </g>
          )}
          {!day && <g transform={`translate(${moonX} ${moonY})`}><circle r="17" fill="#EEF2FF" /><circle r="17" cx="7" cy="-4" fill={skyTop} opacity=".9" /></g>}

          {/* Aso Rock */}
          <path d="M330 432C350 352 404 300 478 280c62-17 140-6 196 34 34 25 50 70 56 118z" fill={rock} />
          <path d="M478 280c-20 40-26 92-18 152h-46c-6-62 14-118 64-152zM600 290c26 34 40 84 42 142h-26c0-50-6-100-16-142z" fill={rockShade} opacity=".55" />
          <path d="M478 280c62-17 140-6 196 34" stroke="#fff" strokeOpacity={0.25 * light} strokeWidth="2" fill="none" />

          {/* far city */}
          <g fill={mix('#0C1840', '#A9B0C6', light)}>
            {[[20, 392, 40, 40], [64, 372, 26, 60], [94, 400, 50, 32], [470, 396, 36, 36], [512, 380, 22, 52], [540, 404, 60, 28], [610, 390, 30, 42], [646, 404, 74, 28]].map(([x, y, ww, h], i) => <rect key={i} x={x} y={y} width={ww} height={h} />)}
          </g>
          <g fill="#FFD27A" opacity={clamp(dark * 1.3 - 0.3)}>
            {[[70, 384], [78, 398], [520, 392], [520, 406], [618, 402], [660, 414]].map(([x, y], i) => <rect key={i} x={x} y={y} width="4" height="4" />)}
          </g>

          {/* ground */}
          <path d="M0 432h720v128H0z" fill={ground} />
          <path d="M0 470c120-14 260-18 400-12s230 16 320 10v92H0z" fill={ground2} />

          {/* tree */}
          <g>
            <rect x="62" y="400" width="7" height="70" fill={mix('#0B1436', '#6B5A43', light)} />
            <circle cx="66" cy="392" r="34" fill={mix('#0D1A42', '#5E8F55', light)} />
            <circle cx="46" cy="404" r="22" fill={mix('#0D1A42', '#6FA062', light)} />
            <circle cx="88" cy="404" r="20" fill={mix('#0C1840', '#557F4C', light)} />
          </g>

          {/* house shadow */}
          <ellipse cx="290" cy="474" rx="210" ry="12" fill="#000" opacity={0.12 + light * 0.08} />

          {/* garage block */}
          <rect x="120" y="378" width="70" height="94" fill={wallSide} />
          <rect x="132" y="408" width="46" height="64" fill={mix('#101C48', '#C8D0E3', light)} />
          {[0, 1, 2, 3].map(i => <path key={i} d={`M132 ${420 + i * 13}h46`} stroke={mix('#0A1336', '#AAB4CC', light)} strokeWidth="1.5" />)}
          {/* main block */}
          <rect x="186" y="318" width="190" height="154" fill={wall} />
          <rect x="376" y="330" width="16" height="142" fill={wallSide} />
          {/* roof slab with panels */}
          <path d="M176 322 398 286v12L176 334z" fill={mix('#0A1336', '#2B3550', light)} />
          <g transform="translate(184 318) rotate(-9.2)">
            {[0, 1].map(r => [0, 1, 2, 3, 4, 5].map(c => (
              <g key={`${r}${c}`} transform={`translate(${c * 34.5} ${-30 + r * 15})`}>
                <rect width="32" height="13.5" rx="1" fill="url(#ss-cell)" stroke="#C9D3EC" strokeWidth=".8" />
                <path d="M0 6.7h32M10.6 0v13.5M21.3 0v13.5" stroke="#6E8BDB" strokeOpacity=".5" strokeWidth=".5" />
                <rect width="32" height="13.5" fill="#fff" opacity={0.35 * light * (1 - Math.abs(c - (f * 6)) / 6)} />
              </g>
            )))}
            <path d="M2 2 205 2" stroke={mix('#0A1336', '#5A6377', light)} strokeWidth="2" />
          </g>
          {/* windows */}
          {[[204, 344, 52, 46], [270, 344, 52, 46], [336, 344, 26, 46], [204, 404, 52, 46]].map(([x, y, ww, h], i) => (
            <g key={i}>
              {lightsOn && <circle cx={x + ww / 2} cy={y + h / 2} r="46" fill="url(#ss-glow)" />}
              <rect x={x} y={y} width={ww} height={h} fill={win} />
              <path d={`M${x + ww / 2} ${y}v${h}`} stroke={wall} strokeWidth="2" />
            </g>
          ))}
          {/* sign and flag */}
          <g transform="translate(206 391)">
            <rect width="152" height="12" rx="2" fill="#FFFFFF" stroke="#0A1433" strokeOpacity=".15" />
            <path d="M8 2.5h3v2.5h2.5v3H11v2.5H8V8H5.5V5H8z" fill="#2E9E4F" />
            <text x="80" y="9" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0A1433" style={{ fontFamily: 'Archivo, sans-serif', letterSpacing: '.06em' }}>PRIMARY HEALTH CENTRE</text>
          </g>
          <rect x="104" y="318" width="3" height="154" fill={mix('#1A2550', '#9AA3B8', light)} />
          <g transform="translate(107 320)">
            <path d="M0 0h12v18H0z" fill="#008751" /><path d="M12 0h12v18H12z" fill="#FFFFFF" /><path d="M24 0h12v18H24z" fill="#008751" />
          </g>
          {/* door */}
          <rect x="282" y="404" width="34" height="68" fill={mix('#0E1A45', '#1537A6', light)} />
          <circle cx="310" cy="440" r="2" fill="#FFD27A" />

          {/* inverter on side wall */}
          <g transform="translate(398 360)">
            <rect width="30" height="40" rx="3" fill="#F4F6FB" stroke="#0A1433" strokeOpacity=".2" />
            <rect x="6" y="7" width="18" height="10" rx="1.5" fill={P > 0 || L > 0 ? '#3CE0A0' : '#334'} opacity=".85" />
            <path d="M8 26h14M8 31h10" stroke="#0A1433" strokeOpacity=".25" strokeWidth="2" />
          </g>
          {/* battery cabinet */}
          <g transform="translate(446 362)">
            <rect x="-2" y="106" width="58" height="6" rx="2" fill="#000" opacity=".15" />
            <rect width="54" height="108" rx="4" fill="#FBFCFF" stroke="#0A1433" strokeOpacity=".18" />
            <rect y="0" width="54" height="14" rx="4" fill="#1C2440" />
            <rect x="8" y="26" width="38" height="66" rx="3" fill="#E7ECF8" />
            <rect x="8" y={26 + 66 * (1 - S)} width="38" height={66 * S} rx="3" fill={S < 0.25 ? '#FF6B1A' : '#2E9E4F'} opacity=".9" />
            <text x="27" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0A1433" style={{ fontFamily: 'IBM Plex Mono, monospace' }}>{Math.round(S * 100)}%</text>
          </g>

          {/* second street light */}
          <g>
            {lightsOn && <path d="M684 330 650 470h70z" fill="url(#ss-cone)" opacity={clamp(dark * 1.1)} />}
            <rect x="698" y="326" width="4" height="146" fill={mix('#1A2550', '#9AA3B8', light)} />
            <rect x="676" y="324" width="24" height="6" fill="#E9EDF6" transform="rotate(-6 690 327)" />
          </g>
          {/* street light */}
          <g>
            {lightsOn && <path d="M612 302 560 470h120z" fill="url(#ss-cone)" opacity={clamp(dark * 1.2)} />}
            <rect x="633" y="298" width="5" height="174" fill={mix('#1A2550', '#9AA3B8', light)} />
            <path d="M600 296h40v8h-40z" fill="#E9EDF6" transform="rotate(-6 620 300)" />
            <rect x="600" y="301" width="28" height="4" fill={lightsOn ? '#FFF2C7' : '#C9D2E6'} transform="rotate(-6 620 300)" />
          </g>

          {/* energy flows */}
          <g fill="none" strokeLinecap="round">
            <path d="M330 296C360 300 388 320 404 360" stroke="#FFB21A" strokeWidth={w(P)} className="flow" opacity={P > 0.05 ? 1 : 0} />
            <path d="M428 385C438 385 442 388 446 392" stroke={charging ? '#2E9E4F' : '#FF6B1A'} strokeWidth={w(Math.abs(net))} className={charging ? 'flow' : 'flow-rev'} opacity={Math.abs(net) > 0.05 && !(S <= 0.121 && net < 0) ? 1 : 0} />
            <path d="M398 392C360 398 330 410 300 418" stroke="#7FA2FF" strokeWidth={w(L)} className="flow" />
          </g>
        </svg>

        {/* HUD */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2 sm:left-5 sm:top-5">
          <span className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-semibold text-ink shadow-sm backdrop-blur">
            {day ? <Sun size={14} className="text-flare" /> : <Moon size={14} className="text-tico" />}
            Abuja <span className="num font-mono">{fmt(t)}</span>
          </span>
          {live && <span className="flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur"><Radio size={12} className="text-flare" />Live</span>}
        </div>
        <div className="grid grid-cols-3 gap-px bg-line">
          <Stat icon={<Sun size={15} />} label="Solar" value={`${P.toFixed(1)} kW`} tone="text-[#E89400]" />
          <Stat icon={<Home size={15} />} label="Facility" value={`${L.toFixed(1)} kW`} tone="text-tico" />
          <Stat icon={charging ? <BatteryCharging size={15} /> : <BatteryMedium size={15} />} label={charging ? 'Charging' : net < -0.05 ? 'Supplying' : 'Battery'} value={`${Math.round(S * 100)}%`} tone={charging ? 'text-leaf' : 'text-flare'} />
        </div>
      </div>

      {/* scrubber */}
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-white/80 px-4 py-2 backdrop-blur">
        <label htmlFor="ss-time" className="shrink-0 text-[13px] font-semibold text-ink/60">Drag the day</label>
        <input id="ss-time" type="range" min={0} max={23.98} step={0.05} value={t}
          onChange={e => { setLive(false); cancelAnimationFrame(raf.current!); setT(+e.target.value); }}
          className="h-11 w-full cursor-pointer accent-[#FF6B1A]" aria-valuetext={fmt(t)} />
        <button onClick={() => { setLive(true); setT(nowWAT()); }} disabled={live}
          className="shrink-0 rounded-full border border-line px-3 py-1.5 text-[13px] font-semibold text-tico transition hover:border-tico disabled:opacity-40">Now</button>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone: string }) {
  return (
    <div className="bg-white px-3 py-2.5 sm:px-5 sm:py-3">
      <p className={`flex items-center gap-1.5 text-[12px] font-semibold ${tone}`}>{icon}<span className="truncate">{label}</span></p>
      <p className="num font-mono text-[15px] font-medium text-ink sm:text-lg">{value}</p>
    </div>
  );
}
