'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Phone, Mail, MapPin, MessageCircle, Check, Clock, ArrowRight } from 'lucide-react';
import { api } from '@/lib/store';
import { useSettings } from '@/lib/hooks';
import { waLink } from '@/lib/format';

export default function ContactPage() { return <Suspense><Contact /></Suspense>; }

function Contact() {
  const params = useSearchParams();
  const s = useSettings();
  const [f, setF] = useState({ name: '', organisation: '', phone: '', email: '', city: '', segment: 'Commercial', message: '' });
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');

  useEffect(() => {
    const seg = params.get('segment'); const prod = params.get('product'); const topic = params.get('topic');
    setF(x => ({ ...x,
      segment: seg || (topic === 'order' ? 'Order update' : x.segment),
      message: prod ? `I would like a quotation for: ${prod.replace(/-/g, ' ')}.` : topic === 'order' ? 'I would like an update on my order. Order reference: ' : x.message }));
  }, [params]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setState('busy');
    try { await api.quotes.save({ id: '', ...f, sizing: null, status: 'new', createdAt: 0 }); setState('done'); }
    catch { setState('error'); }
  };

  return (
    <section className="wrap grid gap-12 py-14 lg:grid-cols-[1fr_1.2fr] lg:py-20">
      <div>
        <p className="kicker mb-4"><span className="h-2 w-2 rounded-full bg-flare" />Contact</p>
        <h1 className="display text-[clamp(2.4rem,5vw,4rem)]">Talk to the team that installs it.</h1>
        <p className="lead mt-5">Tell us about your building and what you need to run. We reply the same working day.</p>
        <ul className="mt-10 space-y-3">
          {[
            { I: Phone, l: 'Call', v: s.phone, h: `tel:${s.phone.replace(/\s/g, '')}` },
            { I: MessageCircle, l: 'WhatsApp', v: s.phone, h: waLink(s.whatsapp, 'Hello Tico Energy') },
            { I: Mail, l: 'Email', v: s.email, h: `mailto:${s.email}` },
          ].map(({ I, l, v, h }) => (
            <li key={l}><a href={h} target={l === 'WhatsApp' ? '_blank' : undefined} rel="noreferrer" className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-tico-sky text-tico"><I size={20} /></span>
              <span><span className="block text-[13px] text-ink/55">{l}</span><span className="num break-all font-semibold">{v}</span></span>
            </a></li>
          ))}
          <li className="card flex items-start gap-4 p-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-tico-sky text-tico"><MapPin size={20} /></span>
            <span><span className="block text-[13px] text-ink/55">Head office</span><span className="font-semibold">{s.address}</span></span>
          </li>
          <li className="flex items-center gap-2 px-1 text-sm text-ink/60"><Clock size={16} />Monday to Saturday, 8:00 – 18:00</li>
        </ul>
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6 sm:p-10">
        {state === 'done' ? (
          <div className="grid min-h-[420px] place-items-center text-center">
            <div>
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf/15 text-leaf"><Check size={32} /></span>
              <h2 className="display mt-6 text-3xl">Request received.</h2>
              <p className="lead mx-auto mt-3">Thank you, {f.name.split(' ')[0]}. Our team will call you on {f.phone} shortly.</p>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
            <h2 className="h3 sm:col-span-2 !text-2xl">Send us a message</h2>
            <Link href="/government/#proposal" className="sm:col-span-2 flex items-center justify-between gap-3 rounded-2xl bg-tico-sky p-4 text-[15px] font-semibold text-tico-deep hover:bg-tico-sky/70">Government agency or large project? Use the proposal form instead.<ArrowRight size={18} className="shrink-0" /></Link>
            <div><label className="label" htmlFor="c-n">Full name</label><input id="c-n" required className="field" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="c-p">Phone</label><input id="c-p" required inputMode="tel" className="field" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="c-o">Organisation (optional)</label><input id="c-o" className="field" value={f.organisation} onChange={e => setF({ ...f, organisation: e.target.value })} /></div>
            <div><label className="label" htmlFor="c-e">Email (optional)</label><input id="c-e" type="email" className="field" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
            <div><label className="label" htmlFor="c-c">City</label><input id="c-c" className="field" value={f.city} onChange={e => setF({ ...f, city: e.target.value })} /></div>
            <div className="sm:col-span-2">
              <span className="label">Type of project</span>
              <div className="flex flex-wrap gap-2">
                {['Commercial', 'Industrial', 'Residential', 'Equipment purchase', 'Maintenance', 'Order update'].map(x => (
                  <button type="button" key={x} onClick={() => setF({ ...f, segment: x })} className={`min-h-[44px] rounded-full px-4 text-sm font-semibold transition ${f.segment === x ? 'bg-tico text-white' : 'bg-tico-mist text-ink/70'}`}>{x}</button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2"><label className="label" htmlFor="c-m">What do you need?</label><textarea id="c-m" required rows={5} className="field" value={f.message} onChange={e => setF({ ...f, message: e.target.value })} placeholder="E.g. 4-bedroom duplex in Gwarinpa, two 1.5 HP ACs, want 12 hours backup." /></div>
            {state === 'error' && <p className="text-sm text-red-600 sm:col-span-2">Could not send right now. Please call or WhatsApp us.</p>}
            <button disabled={state === 'busy'} className="btn-primary sm:col-span-2">{state === 'busy' ? 'Sending…' : 'Send request'}</button>
          </form>
        )}
      </motion.div>
    </section>
  );
}
