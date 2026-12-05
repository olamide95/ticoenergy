'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ArrowRight, ArrowLeft, Building2, ClipboardList, User } from 'lucide-react';
import { api } from '@/lib/store';

export const PROJECT_TYPES = [
  'Street lighting', 'Health facilities', 'Education', 'Government buildings', 'Water & boreholes',
  'Mini-grid / rural electrification', 'Industrial storage (BESS)', 'Bulk equipment supply', 'Operation & maintenance',
];
const SECTORS = ['Federal MDA', 'State government', 'Local government', 'Development partner / NGO', 'Private developer / estate', 'Company / industry', 'Other'];

const STEPS = [
  { t: 'Organisation', I: Building2 },
  { t: 'Project', I: ClipboardList },
  { t: 'Contact', I: User },
];

export function ProposalForm({ initialType }: { initialType?: string }) {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    organisation: '', sector: SECTORS[0], segment: initialType || PROJECT_TYPES[0], reference: '',
    locations: '', scope: '', timeline: '', budget: '', message: '',
    name: '', role: '', phone: '', email: '',
  });
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  useEffect(() => { if (initialType) setF(x => ({ ...x, segment: initialType })); }, [initialType]);
  const set = (k: keyof typeof f, v: string) => setF(x => ({ ...x, [k]: v }));

  const valid = [
    !!f.organisation.trim(),
    !!f.scope.trim() && !!f.locations.trim(),
    !!f.name.trim() && !!f.phone.trim(),
  ];

  const submit = async () => {
    setState('busy');
    try {
      await api.quotes.save({
        id: '', name: f.name, phone: f.phone, email: f.email, role: f.role,
        organisation: `${f.organisation} (${f.sector})`, segment: f.segment, reference: f.reference,
        locations: f.locations, scope: f.scope, timeline: f.timeline, budget: f.budget,
        city: f.locations, message: f.message || 'Proposal request', sizing: null, status: 'new', createdAt: 0,
      });
      setState('done');
    } catch { setState('error'); }
  };

  if (state === 'done') return (
    <div className="grid min-h-[460px] place-items-center p-8 text-center">
      <div>
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf/15 text-leaf"><Check size={32} /></span>
        <h3 className="display mt-6 text-3xl">Request received.</h3>
        <p className="lead mx-auto mt-3">Thank you. Our projects team will contact {f.name.split(' ')[0] || 'you'} within one working day{f.reference ? ` about ${f.reference}` : ''}.</p>
      </div>
    </div>
  );

  return (
    <div className="p-6 sm:p-10">
      <ol className="mb-8 grid grid-cols-3 gap-2">
        {STEPS.map(({ t, I }, i) => (
          <li key={t}>
            <button type="button" onClick={() => i <= step || valid.slice(0, i).every(Boolean) ? setStep(i) : null}
              className={`flex w-full items-center gap-2 border-t-[3px] pt-3 text-left text-[14px] font-semibold transition ${i <= step ? 'border-flare text-ink' : 'border-line text-ink/40'}`}>
              <I size={16} className="shrink-0" /><span className="truncate">{t}</span>
            </button>
          </li>
        ))}
      </ol>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}
          className="grid gap-5 sm:grid-cols-2">
          {step === 0 && <>
            <label className="sm:col-span-2"><span className="label">Organisation name</span><input className="field" value={f.organisation} onChange={e => set('organisation', e.target.value)} placeholder="Ministry, agency, university, company…" /></label>
            <div className="sm:col-span-2">
              <span className="label">Sector</span>
              <div className="flex flex-wrap gap-2">
                {SECTORS.map(x => <button type="button" key={x} onClick={() => set('sector', x)} className={`min-h-[44px] rounded-full px-4 text-sm font-semibold transition ${f.sector === x ? 'bg-tico text-white' : 'bg-tico-mist text-ink/70 hover:text-ink'}`}>{x}</button>)}
              </div>
            </div>
            <label className="sm:col-span-2"><span className="label">Tender, RFQ or file reference (if any)</span><input className="field font-mono" value={f.reference} onChange={e => set('reference', e.target.value)} placeholder="e.g. RFQ/2026/114" /></label>
          </>}
          {step === 1 && <>
            <label className="sm:col-span-2"><span className="label">Type of project</span>
              <select className="field" value={f.segment} onChange={e => set('segment', e.target.value)}>{PROJECT_TYPES.map(x => <option key={x}>{x}</option>)}</select></label>
            <label className="sm:col-span-2"><span className="label">Scope</span><textarea rows={3} className="field" value={f.scope} onChange={e => set('scope', e.target.value)} placeholder="e.g. 420 all-in-one street lights, supply and installation; or 250 kWh storage for a teaching hospital" /></label>
            <label><span className="label">Location(s)</span><input className="field" value={f.locations} onChange={e => set('locations', e.target.value)} placeholder="State, LGA, number of sites" /></label>
            <label><span className="label">Target timeline</span><input className="field" value={f.timeline} onChange={e => set('timeline', e.target.value)} placeholder="e.g. Q1 2027" /></label>
            <label className="sm:col-span-2"><span className="label">Budget or funding source (optional)</span><input className="field" value={f.budget} onChange={e => set('budget', e.target.value)} placeholder="Appropriation, grant, donor-funded…" /></label>
          </>}
          {step === 2 && <>
            <label><span className="label">Full name</span><input className="field" value={f.name} onChange={e => set('name', e.target.value)} /></label>
            <label><span className="label">Position</span><input className="field" value={f.role} onChange={e => set('role', e.target.value)} placeholder="e.g. Director of Procurement" /></label>
            <label><span className="label">Phone</span><input className="field" inputMode="tel" value={f.phone} onChange={e => set('phone', e.target.value)} /></label>
            <label><span className="label">Official email</span><input type="email" className="field" value={f.email} onChange={e => set('email', e.target.value)} /></label>
            <label className="sm:col-span-2"><span className="label">Anything else we should know?</span><textarea rows={3} className="field" value={f.message} onChange={e => set('message', e.target.value)} placeholder="Site conditions, specifications, documents you will share…" /></label>
          </>}
        </motion.div>
      </AnimatePresence>
      {state === 'error' && <p className="mt-4 text-sm text-red-600">We could not send this right now. Please call or email us.</p>}
      <div className="mt-8 flex items-center justify-between gap-3">
        {step > 0 ? <button type="button" onClick={() => setStep(step - 1)} className="btn-ghost"><ArrowLeft size={16} />Back</button> : <span className="text-[13px] text-ink/50">Takes about two minutes</span>}
        {step < 2
          ? <button type="button" disabled={!valid[step]} onClick={() => setStep(step + 1)} className="btn-blue">Continue <ArrowRight size={16} /></button>
          : <button type="button" disabled={!valid[2] || state === 'busy'} onClick={submit} className="btn-primary">{state === 'busy' ? 'Sending…' : 'Request proposal'}</button>}
      </div>
    </div>
  );
}
