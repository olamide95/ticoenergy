'use client';
import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/store';
import { useAsync } from '@/lib/hooks';
import type { Testimonial } from '@/lib/types';
import { PageHead, Panel, Badge, Drawer, F, Toggle, Confirm, Empty } from '@/components/admin/ui';

const blank = (): Testimonial => ({ id: '', name: '', location: '', quote: '', published: true, createdAt: 0 });

export default function TestimonialsAdmin() {
  const { data: items = [], reload, loading } = useAsync(() => api.testimonials.list(true), []);
  const [edit, setEdit] = useState<Testimonial | null>(null);
  const [del, setDel] = useState<Testimonial | null>(null);
  return (
    <>
      <PageHead title="Testimonials" sub="Words from real customers, used with their permission. The section appears on the home page once one is published."
        actions={<button onClick={() => setEdit(blank())} className="btn-primary !min-h-[44px]"><Plus size={16} />Add testimonial</button>} />
      {!loading && !items.length ? <Panel><Empty title="No testimonials yet" text="Ask a happy customer for a sentence or two and add it here." /></Panel> : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map(t => (
            <button key={t.id} onClick={() => setEdit(t)} className="rounded-2xl border border-line bg-white p-6 text-left hover:shadow-plate">
              <div className="flex justify-between gap-3"><p className="font-bold">{t.name}<span className="font-normal text-ink/55"> · {t.location}</span></p><Badge v={t.published ? 'live' : 'draft'}>{t.published ? 'Live' : 'Hidden'}</Badge></div>
              <p className="mt-3 text-[15px] text-ink/75">“{t.quote}”</p>
            </button>
          ))}
        </div>
      )}
      <Editor item={edit} onClose={() => setEdit(null)} onDelete={t => { setEdit(null); setDel(t); }} onSave={async t => { await api.testimonials.save(t); setEdit(null); reload(); }} />
      <Confirm open={!!del} text={`Delete the testimonial from ${del?.name}?`} onNo={() => setDel(null)} onYes={async () => { await api.testimonials.remove(del!.id); setDel(null); reload(); }} />
    </>
  );
}

function Editor({ item, onClose, onSave, onDelete }: { item: Testimonial | null; onClose: () => void; onSave: (t: Testimonial) => Promise<void>; onDelete: (t: Testimonial) => void }) {
  const [t, setT] = useState<Testimonial>(item ?? blank());
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (item) setT(item); }, [item]);
  return (
    <Drawer open={!!item} onClose={onClose} title={t.id ? 'Edit testimonial' : 'New testimonial'}
      footer={<>
        {t.id && <button onClick={() => onDelete(t)} className="mr-auto grid h-11 w-11 place-items-center rounded-full text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 size={18} /></button>}
        <button onClick={onClose} className="btn-ghost !min-h-[44px]">Cancel</button>
        <button disabled={busy || !t.name || !t.quote} onClick={async () => { setBusy(true); await onSave(t); setBusy(false); }} className="btn-blue !min-h-[44px]">Save</button>
      </>}>
      <div className="grid gap-5">
        <F label="Customer name"><input value={t.name} onChange={e => setT({ ...t, name: e.target.value })} className="field" /></F>
        <F label="Location or organisation"><input value={t.location} onChange={e => setT({ ...t, location: e.target.value })} className="field" placeholder="e.g. Maitama, Abuja" /></F>
        <F label="What they said"><textarea rows={5} value={t.quote} onChange={e => setT({ ...t, quote: e.target.value })} className="field" /></F>
        <Toggle checked={t.published} onChange={v => setT({ ...t, published: v })} label="Show on website" />
      </div>
    </Drawer>
  );
}
