'use client';
import Link from 'next/link';
import { useState } from 'react';
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';
import { Logo } from './Logo';
import { useSettings } from '@/lib/hooks';
import { CATEGORIES } from '@/lib/types';
import { waLink } from '@/lib/format';

export function Footer() {
  const s = useSettings();
  const [year] = useState(() => new Date().getFullYear());
  return (
    <footer className="relative overflow-hidden bg-tico-night text-white">
      <svg className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] opacity-[0.07]" viewBox="0 0 200 200" aria-hidden>
        <g fill="none" stroke="#fff" strokeWidth=".6">
          {Array.from({ length: 9 }).map((_, i) => <circle key={i} cx="100" cy="100" r={12 + i * 11} />)}
        </g>
      </svg>
      <div className="wrap relative grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Logo light />
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/65">
            Solar and storage contractor for government, institutions and large-scale projects. Supply, installation and maintenance across Nigeria. SolarPro Partner Distributor.
          </p>
          <a href={waLink(s.whatsapp, 'Hello Tico Energy, I would like to make an enquiry.')} target="_blank" rel="noreferrer" className="btn mt-6 bg-[#25D366] text-ink hover:brightness-95">
            <MessageCircle size={18} /> Chat on WhatsApp
          </a>
        </div>
        <div className="grid grid-cols-2 gap-8 md:col-span-5 sm:grid-cols-2">
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white/50">Shop</h3>
            <ul className="space-y-2.5 text-[15px]">
              {CATEGORIES.map(c => <li key={c.id}><Link className="text-white/80 hover:text-white" href={`/shop/?c=${c.id}`}>{c.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold text-white/50">Company</h3>
            <ul className="space-y-2.5 text-[15px]">
              {[['About us', '/about/'], ['Projects', '/projects/'], ['Government & large projects', '/government/'], ['Request a proposal', '/government/#proposal'], ['Track an order', '/contact/?topic=order']].map(([l, h]) => (
                <li key={h + l}><Link className="text-white/80 hover:text-white" href={h}>{l}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="md:col-span-3">
          <h3 className="mb-4 text-sm font-semibold text-white/50">Head office</h3>
          <ul className="space-y-4 text-[15px] text-white/80">
            <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-flare" />{s.address}</li>
            <li className="flex gap-3"><Phone size={18} className="shrink-0 text-flare" /><a className="num hover:text-white" href={`tel:${s.phone.replace(/\s/g, '')}`}>{s.phone}</a></li>
            <li className="flex gap-3"><Mail size={18} className="shrink-0 text-flare" /><a className="break-all hover:text-white" href={`mailto:${s.email}`}>{s.email}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-6 text-[13px] text-white/50 md:flex-row md:justify-between">
          <p>© {year} Tico Energy Limited · RC 1735702 · Incorporated in Abuja, 2020</p>
          <p>Your trusted energy partner</p>
        </div>
      </div>
    </footer>
  );
}
