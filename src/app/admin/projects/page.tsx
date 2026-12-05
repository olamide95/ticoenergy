'use client';
import { useEffect, useState } from 'react';
import { Plus, Trash2, MapPin } from 'lucide-react';
import { api } from '@/lib/store';
import { useAsync } from '@/lib/hooks';
import { date } from '@/lib/format';
import type { Project } from '@/lib/types';
import { PageHead, Badge, Drawer, F, Toggle, Images, Confirm, Empty } from '@/components/admin/ui';

const SEGS: Project['segment'][] = ['Government', 'Institutional', 'Industrial', 'Commercial', 'Residential'];
const blank = (): Project => ({ id: '', title: '', location: 'Abuja', segment: 'Residential', capacity: '', summary: '', images: [], completedOn: new Date().toLocaleDateString('en-CA'), published: true, createdAt: 0 });

export default function ProjectsAdmin() {
  const { data: items = [], reload, loading } = useAsync(() => api.projects.adminList(), []);
  const [edit, setEdit] = useState<Project | null>(null);
  const [del, setDel] = useState<Project | null>(null);
  return (
    <>
      <PageHead title="Projects" sub="Jobs you have completed. Published projects appear on the Projects page and the home page."
        actions={<button onClick={() => setEdit(blank())} className="btn-primary !min-h-[44px]"><Plus size={16} />Upload a job</button>} />
      {!loading && !items.length ? <div className="rounded-2xl border border-line bg-white"><Empty title="No projects yet" text="Upload photos of your first completed installation." /></div> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map(p => (
            <button key={p.id} onClick={() => setEdit(p)} className="group overflow-hidden rounded-2xl border border-line bg-white text-left transition hover:-translate-y-0.5 hover:shadow-plate">
              <div className="relative aspect-[16/10] bg-tico-mist">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}
                <span className="absolute left-3 top-3"><Badge v={p.published ? 'live' : 'draft'}>{p.published ? 'Live' : 'Hidden'}</Badge></span>
                <span className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2 py-0.5 text-[12px] font-semibold text-white">{p.images.length} photo{p.images.length === 1 ? '' : 's'}</span>
              </div>
              <div className="p-4">
                <p className="text-[12px] font-semibold text-tico">{p.segment} · {date(new Date(p.completedOn).getTime())}</p>
                <p className="mt-1 font-bold">{p.title}</p>
                <p className="mt-1 flex items-center gap-1 text-[13px] text-ink/55"><MapPin size={13} />{p.location}</p>
              </div>
            </button>
          ))}
        </div>
      )}
      <Editor item={edit} onClose={() => setEdit(null)} onDelete={p => { setEdit(null); setDel(p); }} onSave={async p => { await api.projects.save(p); setEdit(null); reload(); }} />
      <Confirm open={!!del} text={`Delete “${del?.title}”?`} onNo={() => setDel(null)} onYes={async () => { await api.projects.remove(del!.id); setDel(null); reload(); }} />
    </>
  );
}

function Editor({ item, onClose, onSave, onDelete }: { item: Project | null; onClose: () => void; onSave: (p: Project) => Promise<void>; onDelete: (p: Project) => void }) {
  const [p, setP] = useState<Project>(item ?? blank());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { if (item) { setP(item); setErr(''); } }, [item]);
  const set = <K extends keyof Project>(k: K, v: Project[K]) => setP(x => ({ ...x, [k]: v }));
  const save = async () => {
    if (!p.title.trim()) return setErr('Add a title.');
    if (!p.images.length) return setErr('Add at least one photo.');
    setBusy(true); try { await onSave(p); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Drawer open={!!item} onClose={onClose} title={p.id ? 'Edit project' : 'Upload a completed job'} wide
      footer={<>
        {p.id && <button onClick={() => onDelete(p)} className="mr-auto grid h-11 w-11 place-items-center rounded-full text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 size={18} /></button>}
        <button onClick={onClose} className="btn-ghost !min-h-[44px]">Cancel</button>
        <button disabled={busy} onClick={save} className="btn-blue !min-h-[44px]">{busy ? 'Saving…' : 'Save project'}</button>
      </>}>
      <div className="grid gap-5 sm:grid-cols-2">
        <F label="Photos" className="sm:col-span-2"><Images value={p.images} onChange={v => set('images', v)} folder="projects" /></F>
        <F label="Title" className="sm:col-span-2"><input value={p.title} onChange={e => set('title', e.target.value)} className="field" placeholder="e.g. 10 kVA hybrid system for a duplex" /></F>
        <F label="Location"><input value={p.location} onChange={e => set('location', e.target.value)} className="field" placeholder="e.g. Gwarinpa, Abuja" /></F>
        <F label="Segment"><select value={p.segment} onChange={e => set('segment', e.target.value as Project['segment'])} className="field">{SEGS.map(s => <option key={s}>{s}</option>)}</select></F>
        <F label="System installed"><input value={p.capacity} onChange={e => set('capacity', e.target.value)} className="field font-mono" placeholder="10 kVA · 15 kWh · 12 × 550 W" /></F>
        <F label="Completed on"><input type="date" value={p.completedOn} onChange={e => set('completedOn', e.target.value)} className="field" /></F>
        <F label="What we did" className="sm:col-span-2"><textarea rows={4} value={p.summary} onChange={e => set('summary', e.target.value)} className="field" /></F>
        <div className="sm:col-span-2"><Toggle checked={p.published} onChange={v => set('published', v)} label="Show on website" /></div>
        {err && <p className="text-sm text-red-600 sm:col-span-2">{err}</p>}
      </div>
    </Drawer>
  );
}
