'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';

export const FAQS = [
  { q: 'Do you take on government contracts and tenders?', a: 'Yes. We work with ministries, departments and agencies, state and local governments, and development partners. Send the RFQ or tender reference through our proposal form and we respond with a technical and commercial proposal.' },
  { q: 'Can you deliver projects across several sites and states?', a: 'Our head office is in the Central Business District, Abuja, and we deliver across Nigeria. Multi-site projects are planned with a site-by-site schedule, a named project lead and progress reporting.' },
  { q: 'What do you provide before a contract is awarded?', a: 'Site surveys, engineering design, a detailed bill of quantities, technical data sheets for every component and a delivery timeline. Procurement documents required by your tender are provided on request.' },
  { q: 'Can you supply equipment in bulk?', a: 'Yes. We hold stock in Abuja and, as a SolarPro Partner Distributor, source genuine equipment in volume, including all-in-one street lights, inverters, lithium batteries and 125 kWh storage cabinets.' },
  { q: 'Do you offer maintenance after handover?', a: 'Yes. Operation and maintenance agreements cover scheduled inspections, cleaning, battery health checks and fault response, so public assets keep working long after commissioning.' },
  { q: 'Do you still serve homes and businesses?', a: 'We do. Homes, offices and factories can buy from the shop or ask for an installed system through the contact form.' },
];

export function Faq({ items = FAQS }: { items?: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f, i) => (
        <div key={f.q}>
          <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}
            className="flex w-full items-center justify-between gap-6 py-6 text-left">
            <span className="text-lg font-bold sm:text-xl" style={{ fontStretch: '108%' }}>{f.q}</span>
            <motion.span animate={{ rotate: open === i ? 45 : 0 }} className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${open === i ? 'bg-flare text-white' : 'bg-tico-mist text-tico'}`}><Plus size={18} /></motion.span>
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <p className="max-w-3xl pb-6 text-[16px] leading-relaxed text-ink/70">{f.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
