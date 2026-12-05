'use client';
import { useEffect, useState } from 'react';
import { Check, Database, RotateCcw } from 'lucide-react';
import { api, DEMO, resetDemo } from '@/lib/store';
import type { Settings } from '@/lib/types';
import { SEED_SETTINGS } from '@/lib/seed';
import { PageHead, Panel, F, Toggle } from '@/components/admin/ui';

export default function SettingsAdmin() {
  const [s, setS] = useState<Settings>(SEED_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [seedMsg, setSeedMsg] = useState('');
  useEffect(() => { api.settings.get().then(setS); }, []);
  const save = async () => { setBusy(true); await api.settings.save(s); setBusy(false); setSaved(true); setTimeout(() => setSaved(false), 2200); };

  return (
    <>
      <PageHead title="Settings" sub="Contact details, promotions and payment information shown on the website."
        actions={<button disabled={busy} onClick={save} className="btn-blue !min-h-[44px]">{saved ? <><Check size={16} />Saved</> : busy ? 'Saving…' : 'Save settings'}</button>} />
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Contact">
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <F label="Phone"><input value={s.phone} onChange={e => setS({ ...s, phone: e.target.value })} className="field" /></F>
            <F label="WhatsApp number" hint="International format, digits only, e.g. 2347068271603"><input value={s.whatsapp} onChange={e => setS({ ...s, whatsapp: e.target.value.replace(/\D/g, '') })} className="field font-mono" /></F>
            <F label="Email" className="sm:col-span-2"><input type="email" value={s.email} onChange={e => setS({ ...s, email: e.target.value })} className="field" /></F>
            <F label="Office address" className="sm:col-span-2"><textarea rows={2} value={s.address} onChange={e => setS({ ...s, address: e.target.value })} className="field" /></F>
          </div>
        </Panel>
        <Panel title="Promotion bar">
          <div className="grid gap-5 p-5">
            <Toggle checked={s.promo.active} onChange={v => setS({ ...s, promo: { ...s.promo, active: v } })} label="Show the bar at the top of the website" />
            <F label="Message"><input value={s.promo.text} onChange={e => setS({ ...s, promo: { ...s.promo, text: e.target.value } })} className="field" maxLength={110} /></F>
          </div>
        </Panel>
        <Panel title="Bank transfer details">
          <div className="grid gap-5 p-5 sm:grid-cols-2">
            <F label="Bank"><input value={s.bank.name} onChange={e => setS({ ...s, bank: { ...s.bank, name: e.target.value } })} className="field" /></F>
            <F label="Account number"><input value={s.bank.accountNumber} onChange={e => setS({ ...s, bank: { ...s.bank, accountNumber: e.target.value.replace(/\D/g, '') } })} className="field font-mono" inputMode="numeric" /></F>
            <F label="Account name" className="sm:col-span-2"><input value={s.bank.accountName} onChange={e => setS({ ...s, bank: { ...s.bank, accountName: e.target.value } })} className="field" /></F>
          </div>
        </Panel>
        <Panel title="Delivery">
          <div className="p-5"><F label="Standard delivery fee (₦)" hint="Added to online orders at checkout"><input type="number" min={0} value={s.deliveryFee} onChange={e => setS({ ...s, deliveryFee: +e.target.value })} className="field font-mono" /></F></div>
        </Panel>
        <Panel title="Data" className="xl:col-span-2">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            {DEMO ? (
              <>
                <p className="flex-1 text-[14px] text-ink/65">Demo mode keeps sample data in this browser only. Reset to start again from the original catalogue and sample sales.</p>
                <button onClick={() => { resetDemo(); location.reload(); }} className="btn-ghost !min-h-[44px]"><RotateCcw size={16} />Reset demo data</button>
              </>
            ) : (
              <>
                <p className="flex-1 text-[14px] text-ink/65">Load the starter catalogue (products, projects and settings) into Firebase. Use once on a new project; it does not create any sales.</p>
                <button onClick={async () => { setSeedMsg('Loading…'); try { await api.seed(); setSeedMsg('Starter catalogue loaded.'); } catch (e) { setSeedMsg((e as Error).message); } }} className="btn-ghost !min-h-[44px]"><Database size={16} />Load starter catalogue</button>
                {seedMsg && <span className="text-sm text-ink/60">{seedMsg}</span>}
              </>
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
