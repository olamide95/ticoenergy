'use client';
import { ReactNode, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Upload, Loader2, Trash2, GripVertical } from 'lucide-react';
import { uploadImage } from '@/lib/store';

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] font-extrabold leading-tight" style={{ fontStretch: '112%' }}>{title}</h1>
        {sub && <p className="mt-1 text-[15px] text-ink/55">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className = '' }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-white ${className}`}>
      {title && <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4"><h2 className="text-[15px] font-bold">{title}</h2>{action}</header>}
      {children}
    </section>
  );
}

export function Drawer({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[80] bg-ink/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className={`fixed inset-y-0 right-0 z-[81] flex w-full flex-col bg-white shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-xl'}`}>
            <header className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="text-lg font-bold" style={{ fontStretch: '110%' }}>{title}</h2>
              <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5" aria-label="Close"><X size={20} /></button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
            {footer && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-6 py-4">{footer}</footer>}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function F({ label, children, hint, className = '' }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return <label className={`block ${className}`}><span className="label">{label}</span>{children}{hint && <span className="mt-1 block text-[12px] text-ink/50">{hint}</span>}</label>;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex min-h-[44px] items-center gap-3 text-[15px] font-medium" aria-pressed={checked}>
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-tico' : 'bg-ink/20'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  );
}

const TONES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800', confirmed: 'bg-blue-100 text-blue-800', delivered: 'bg-indigo-100 text-indigo-800',
  installed: 'bg-emerald-100 text-emerald-800', cancelled: 'bg-red-100 text-red-700', paid: 'bg-emerald-100 text-emerald-800',
  unpaid: 'bg-ink/10 text-ink/70', partial: 'bg-amber-100 text-amber-800', new: 'bg-orange-100 text-orange-800', contacted: 'bg-blue-100 text-blue-800',
  won: 'bg-emerald-100 text-emerald-800', lost: 'bg-ink/10 text-ink/60', live: 'bg-emerald-100 text-emerald-800', draft: 'bg-ink/10 text-ink/60',
};
export function Badge({ v, children }: { v: string; children?: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-semibold capitalize ${TONES[v] ?? 'bg-ink/10'}`}>{children ?? v}</span>;
}

export function Images({ value, onChange, folder }: { value: string[]; onChange: (v: string[]) => void; folder: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [drag, setDrag] = useState<number | null>(null);
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr('');
    try { const urls: string[] = []; for (const f of Array.from(files)) urls.push(await uploadImage(f, folder)); onChange([...value, ...urls]); }
    catch (e) { setErr((e as Error).message || 'Upload failed'); } finally { setBusy(false); if (input.current) input.current.value = ''; }
  };
  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((src, i) => (
          <div key={src.slice(-40) + i} draggable onDragStart={() => setDrag(i)} onDragOver={e => e.preventDefault()}
            onDrop={() => { if (drag === null || drag === i) return; const v = [...value]; const [m] = v.splice(drag, 1); v.splice(i, 0, m); onChange(v); setDrag(null); }}
            className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-tico-mist">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-ink/80 px-1.5 py-0.5 text-[10px] font-bold text-white">Cover</span>}
            <GripVertical size={16} className="absolute bottom-1.5 left-1.5 text-white drop-shadow" />
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-red-600 opacity-0 shadow transition group-hover:opacity-100" aria-label="Remove image"><Trash2 size={14} /></button>
          </div>
        ))}
        <button type="button" onClick={() => input.current?.click()}
          onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); add(e.dataTransfer.files); }}
          className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-ink/20 text-ink/50 transition hover:border-tico hover:text-tico">
          {busy ? <Loader2 className="animate-spin" /> : <span className="flex flex-col items-center gap-1 text-[12px] font-semibold"><Upload size={20} />Add photos</span>}
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={e => add(e.target.files)} />
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
      <p className="mt-2 text-[12px] text-ink/50">Drag to reorder. The first photo is the cover. Images are resized automatically.</p>
    </div>
  );
}

export function Confirm({ open, text, onYes, onNo }: { open: boolean; text: string; onYes: () => void; onNo: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] grid place-items-center bg-ink/40 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <p className="text-[16px] font-semibold">{text}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={onNo} className="btn-ghost !min-h-[44px]">Cancel</button>
              <button onClick={onYes} className="btn !min-h-[44px] bg-red-600 text-white hover:bg-red-700">Delete</button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="px-6 py-16 text-center"><p className="font-semibold">{title}</p><p className="mx-auto mt-1 max-w-sm text-[15px] text-ink/55">{text}</p>{action && <div className="mt-5">{action}</div>}</div>;
}

export function toCSV(rows: (string | number)[][]) {
  return rows.map(r => r.map(c => { const s = String(c ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n');
}
export function downloadCSV(name: string, csv: string) {
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = name; a.click();
  } catch {}
}
