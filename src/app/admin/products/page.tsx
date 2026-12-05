'use client';
import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Trash2, Star, Copy } from 'lucide-react';
import { api } from '@/lib/store';
import { useAsync } from '@/lib/hooks';
import { naira, slugify } from '@/lib/format';
import { CATEGORIES, type Product, type Category } from '@/lib/types';
import { PageHead, Panel, Badge, Drawer, F, Toggle, Images, Confirm, Empty } from '@/components/admin/ui';
import { ProductArt } from '@/components/ProductArt';

const blank = (): Product => ({ id: '', slug: '', name: '', brand: 'SolarPro', category: 'inverters', price: 0, stock: 0, images: [], summary: '', description: '', specs: [{ label: '', value: '' }], published: true, createdAt: 0 });

export default function ProductsAdmin() {
  const { data: items = [], reload, loading } = useAsync(() => api.products.adminList(), []);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<'all' | Category>('all');
  const [edit, setEdit] = useState<Product | null>(null);
  const [del, setDel] = useState<Product | null>(null);
  const list = useMemo(() => items.filter(p => (cat === 'all' || p.category === cat) && (!q || (p.name + p.brand).toLowerCase().includes(q.toLowerCase()))), [items, q, cat]);
  const stockValue = items.reduce((s, p) => s + (p.cost ?? p.price) * p.stock, 0);

  return (
    <>
      <PageHead title="Products" sub={`${items.length} products · stock value at cost ${naira(stockValue)}`}
        actions={<button onClick={() => setEdit(blank())} className="btn-primary !min-h-[44px]"><Plus size={16} />Add product</button>} />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
          <label className="relative flex-1"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products" className="field !py-2.5 !pl-10" aria-label="Search" /></label>
          <select value={cat} onChange={e => setCat(e.target.value as Category)} className="field !w-auto !py-2.5" aria-label="Category"><option value="all">All categories</option>{CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
        </div>
        {!loading && !list.length ? <Empty title="No products yet" text="Add your first product to start selling online." action={<button onClick={() => setEdit(blank())} className="btn-blue !min-h-[44px]">Add product</button>} /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-[14px]">
              <thead><tr className="text-left text-[12px] text-ink/50"><th className="px-5 py-3 font-semibold">Product</th><th className="px-3 font-semibold">Category</th><th className="px-3 text-right font-semibold">Price</th><th className="px-3 text-right font-semibold">Margin</th><th className="px-3 text-right font-semibold">Stock</th><th className="px-5 font-semibold">Status</th></tr></thead>
              <tbody>
                {list.map(p => {
                  const margin = p.cost && p.price ? Math.round(((p.price - p.cost) / p.price) * 100) : null;
                  return (
                    <tr key={p.id} onClick={() => setEdit(p)} className="cursor-pointer border-t border-line hover:bg-tico-mist">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-tico-mist">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {p.images[0] ? <img src={p.images[0]} alt="" className="h-full w-full object-cover" /> : <ProductArt category={p.category} className="h-full w-full" />}
                          </div>
                          <div className="min-w-0"><p className="flex items-center gap-1.5 font-semibold">{p.featured && <Star size={13} className="fill-flare text-flare" />}{p.name}</p><p className="text-[12px] text-ink/50">{p.brand}</p></div>
                        </div>
                      </td>
                      <td className="px-3 text-ink/70">{CATEGORIES.find(c => c.id === p.category)?.label}</td>
                      <td className="num px-3 text-right font-semibold">{p.priceOnRequest ? 'On request' : naira(p.price)}</td>
                      <td className="num px-3 text-right text-ink/70">{margin !== null ? `${margin}%` : '—'}</td>
                      <td className={`num px-3 text-right font-mono font-semibold ${p.stock === 0 ? 'text-red-600' : p.stock <= 5 ? 'text-amber-700' : ''}`}>{p.stock}</td>
                      <td className="px-5"><Badge v={p.published ? 'live' : 'draft'}>{p.published ? 'Live' : 'Hidden'}</Badge></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Editor item={edit} onClose={() => setEdit(null)} onDelete={p => { setEdit(null); setDel(p); }}
        onSave={async p => { await api.products.save(p); setEdit(null); reload(); }} />
      <Confirm open={!!del} text={`Delete “${del?.name}”?`} onNo={() => setDel(null)} onYes={async () => { await api.products.remove(del!.id); setDel(null); reload(); }} />
    </>
  );
}

function Editor({ item, onClose, onSave, onDelete }: { item: Product | null; onClose: () => void; onSave: (p: Product) => Promise<void>; onDelete: (p: Product) => void }) {
  const [p, setP] = useState<Product>(item ?? blank());
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { if (item) { setP(item); setErr(''); } }, [item]);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP(x => ({ ...x, [k]: v }));
  const save = async () => {
    if (!p.name.trim()) return setErr('Give the product a name.');
    setBusy(true);
    try { await onSave({ ...p, slug: p.slug || slugify(p.name), specs: p.specs.filter(s => s.label && s.value) }); }
    catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Drawer open={!!item} onClose={onClose} title={p.id ? 'Edit product' : 'New product'} wide
      footer={<>
        {p.id && <button onClick={() => onDelete(p)} className="mr-auto grid h-11 w-11 place-items-center rounded-full text-red-600 hover:bg-red-50" aria-label="Delete"><Trash2 size={18} /></button>}
        {p.id && <button onClick={() => setP({ ...p, id: '', slug: '', name: p.name + ' (copy)', createdAt: 0 })} className="btn-ghost !min-h-[44px]"><Copy size={15} />Duplicate</button>}
        <button onClick={onClose} className="btn-ghost !min-h-[44px]">Cancel</button>
        <button disabled={busy} onClick={save} className="btn-blue !min-h-[44px]">{busy ? 'Saving…' : 'Save product'}</button>
      </>}>
      <div className="grid gap-5 sm:grid-cols-2">
        <F label="Photos" className="sm:col-span-2"><Images value={p.images} onChange={v => set('images', v)} folder="products" /></F>
        <F label="Product name" className="sm:col-span-2"><input value={p.name} onChange={e => set('name', e.target.value)} className="field" /></F>
        <F label="Brand"><input value={p.brand} onChange={e => set('brand', e.target.value)} className="field" /></F>
        <F label="Category"><select value={p.category} onChange={e => set('category', e.target.value as Category)} className="field">{CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></F>
        <F label="Selling price (₦)"><input type="number" min={0} value={p.price} onChange={e => set('price', +e.target.value)} className="field font-mono" disabled={p.priceOnRequest} /></F>
        <F label="Old price (₦)" hint="Shown struck through when higher than the price"><input type="number" min={0} value={p.compareAt ?? ''} onChange={e => set('compareAt', e.target.value ? +e.target.value : undefined)} className="field font-mono" /></F>
        <F label="Cost price (₦)" hint="Private. Used for gross profit."><input type="number" min={0} value={p.cost ?? ''} onChange={e => set('cost', e.target.value ? +e.target.value : undefined)} className="field font-mono" /></F>
        <F label="Units in stock"><input type="number" min={0} value={p.stock} onChange={e => set('stock', +e.target.value)} className="field font-mono" /></F>
        <div className="flex flex-wrap gap-x-8 sm:col-span-2">
          <Toggle checked={p.published} onChange={v => set('published', v)} label="Show on website" />
          <Toggle checked={!!p.featured} onChange={v => set('featured', v)} label="Feature on home page" />
          <Toggle checked={!!p.priceOnRequest} onChange={v => set('priceOnRequest', v)} label="Price on request" />
        </div>
        <F label="One-line summary" className="sm:col-span-2"><input value={p.summary} onChange={e => set('summary', e.target.value)} className="field" maxLength={140} /></F>
        <F label="Description" className="sm:col-span-2"><textarea rows={4} value={p.description} onChange={e => set('description', e.target.value)} className="field" /></F>
        <div className="sm:col-span-2">
          <span className="label">Specifications</span>
          <div className="space-y-2">
            {p.specs.map((s, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_44px] gap-2">
                <input value={s.label} onChange={e => set('specs', p.specs.map((x, j) => j === i ? { ...x, label: e.target.value } : x))} placeholder="e.g. Capacity" className="field !py-2.5" aria-label="Spec label" />
                <input value={s.value} onChange={e => set('specs', p.specs.map((x, j) => j === i ? { ...x, value: e.target.value } : x))} placeholder="e.g. 15 kWh" className="field !py-2.5 font-mono" aria-label="Spec value" />
                <button onClick={() => set('specs', p.specs.filter((_, j) => j !== i))} className="grid h-11 w-11 place-items-center text-ink/40 hover:text-red-600" aria-label="Remove spec"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
          <button onClick={() => set('specs', [...p.specs, { label: '', value: '' }])} className="mt-2 flex min-h-[40px] items-center gap-1 text-sm font-semibold text-tico"><Plus size={15} />Add specification</button>
        </div>
        <F label="Web address (slug)" hint="Leave empty to generate from the name" className="sm:col-span-2"><input value={p.slug} onChange={e => set('slug', slugify(e.target.value))} className="field font-mono" /></F>
        {err && <p className="text-sm text-red-600 sm:col-span-2">{err}</p>}
      </div>
    </Drawer>
  );
}
