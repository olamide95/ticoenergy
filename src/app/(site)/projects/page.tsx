'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '@/lib/store';
import { useAsync } from '@/lib/hooks';
import { date } from '@/lib/format';
import type { Project } from '@/lib/types';
import { Reveal } from '@/components/Reveal';

const SEGS = ['All', 'Government', 'Institutional', 'Industrial', 'Commercial', 'Residential'] as const;

export default function ProjectsPage() {
  const { data, loading } = useAsync(() => api.projects.list(), []);
  const [seg, setSeg] = useState<(typeof SEGS)[number]>('All');
  const [open, setOpen] = useState<Project | null>(null);
  const list = (data ?? []).filter(p => seg === 'All' || p.segment === seg);
  return (
    <>
      <section className="bg-tico-night text-white">
        <div className="wrap py-16 lg:py-24">
          <p className="kicker mb-4 !text-flare"><span className="h-2 w-2 rounded-full bg-flare" />Projects</p>
          <h1 className="display max-w-4xl text-[clamp(2.4rem,5.4vw,4.4rem)]">Installed, commissioned and still running.</h1>
          <p className="lead mt-5 !text-white/70">A record of systems we have supplied and installed for homes, businesses and institutions.</p>
        </div>
      </section>
      <section className="wrap py-12">
        <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto">
          {SEGS.map(s => <button key={s} onClick={() => setSeg(s)} className={`min-h-[44px] shrink-0 rounded-full px-5 text-[14px] font-semibold ${seg === s ? 'bg-ink text-white' : 'bg-white ring-1 ring-line'}`}>{s}</button>)}
        </div>
        {loading ? <div className="h-96 animate-pulse rounded-3xl bg-white" /> : (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
            {list.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 0.06}>
                <button id={p.id} onClick={() => setOpen(p)} className="group block w-full break-inside-avoid overflow-hidden rounded-[24px] bg-white text-left shadow-plate">
                  <div className="overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images[0]} alt={p.title} loading="lazy" className="w-full transition duration-[1.2s] group-hover:scale-105" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3 text-[13px]"><span className="font-semibold text-tico">{p.segment}</span><span className="text-ink/45">{date(new Date(p.completedOn).getTime())}</span></div>
                    <h2 className="h3 mt-2 !text-lg">{p.title}</h2>
                    <p className="mt-1 flex items-center gap-1 text-[14px] text-ink/60"><MapPin size={14} />{p.location}</p>
                    <p className="mt-3 font-mono text-[13px] text-ink/55">{p.capacity}</p>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        )}
        {!loading && !list.length && <p className="py-20 text-center text-ink/60">No {seg.toLowerCase()} projects published yet.</p>}
        <div className="mt-16 rounded-[28px] bg-tico-mist p-10 text-center">
          <h2 className="h2 !text-3xl">Want yours on this page?</h2>
          <Link href="/contact/" className="btn-primary mt-6">Start a project</Link>
        </div>
      </section>
      <Lightbox p={open} onClose={() => setOpen(null)} />
    </>
  );
}

function Lightbox({ p, onClose }: { p: Project | null; onClose: () => void }) {
  const [i, setI] = useState(0);
  return (
    <AnimatePresence onExitComplete={() => setI(0)}>
      {p && (
        <motion.div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/80 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()}
            className="relative grid max-h-[90vh] w-full max-w-5xl overflow-hidden rounded-[28px] bg-white lg:grid-cols-[1.4fr_1fr]">
            <div className="relative bg-ink">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.images[i]} alt={p.title} className="h-full max-h-[60vh] w-full object-contain lg:max-h-[90vh]" />
              {p.images.length > 1 && <>
                <button onClick={() => setI((i - 1 + p.images.length) % p.images.length)} className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90" aria-label="Previous"><ChevronLeft /></button>
                <button onClick={() => setI((i + 1) % p.images.length)} className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/90" aria-label="Next"><ChevronRight /></button>
              </>}
            </div>
            <div className="overflow-y-auto p-8">
              <p className="text-sm font-semibold text-tico">{p.segment} · {p.location}</p>
              <h2 className="display mt-2 text-3xl">{p.title}</h2>
              <p className="mt-3 font-mono text-[14px] text-ink/60">{p.capacity}</p>
              <p className="mt-5 text-[16px] leading-relaxed text-ink/75">{p.summary}</p>
              <Link href="/contact/" className="btn-blue mt-8">Get something similar</Link>
            </div>
            <button onClick={onClose} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white shadow" aria-label="Close"><X size={20} /></button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
