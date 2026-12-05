'use client';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

export function CountUp({ to, decimals = 0, suffix = '', duration = 1600 }: { to: number; decimals?: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(to); return; }
    const s = performance.now(); let r = 0;
    const step = (n: number) => { const k = Math.min(1, (n - s) / duration); setV(to * (1 - (1 - k) ** 4)); if (k < 1) r = requestAnimationFrame(step); };
    r = requestAnimationFrame(step);
    return () => cancelAnimationFrame(r);
  }, [inView, to, duration]);
  return <span ref={ref} className="num">{v.toLocaleString('en-NG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}
