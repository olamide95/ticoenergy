'use client';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronLeft, Minus, Plus, ShieldCheck, Truck, Wrench, MessageCircle } from 'lucide-react';
import { api } from '@/lib/store';
import { useAsync, useSettings } from '@/lib/hooks';
import { useCart } from '@/lib/cart';
import { naira, waLink } from '@/lib/format';
import { CATEGORIES } from '@/lib/types';
import { ProductArt } from '@/components/ProductArt';
import { ProductCard } from '@/components/ProductCard';

export default function ItemPage() { return <Suspense><Item /></Suspense>; }

function Item() {
  const slug = useSearchParams().get('slug') || '';
  const { data: all, loading } = useAsync(() => api.products.list(), []);
  const p = all?.find(x => x.slug === slug);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const s = useSettings();

  if (loading) return <div className="wrap py-24"><div className="h-[520px] animate-pulse rounded-3xl bg-white" /></div>;
  if (!p) return (
    <div className="wrap py-32 text-center">
      <h1 className="display text-4xl">Product not found</h1>
      <Link href="/shop/" className="btn-blue mt-8">Back to shop</Link>
    </div>
  );
  const related = (all ?? []).filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  const cat = CATEGORIES.find(c => c.id === p.category);
  const off = p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;

  return (
    <>
      <div className="wrap pt-6">
        <Link href={`/shop/?c=${p.category}`} className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-ink/60 hover:text-tico"><ChevronLeft size={16} />{cat?.label}</Link>
      </div>
      <section className="wrap grid gap-10 pb-20 pt-4 lg:grid-cols-2 lg:gap-16">
        <div>
          <motion.div key={img} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="relative aspect-square overflow-hidden rounded-[28px] border border-line bg-white">
            {p.images[img] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.images[img]} alt={p.name} className={`h-full w-full ${p.category === 'storage' ? 'object-contain p-6' : 'object-cover'}`} />
            ) : <ProductArt category={p.category} className="h-full w-full p-10" />}
            {off > 0 && <span className="absolute left-5 top-5 rounded-full bg-flare px-3 py-1 text-sm font-bold text-white">Save {off}%</span>}
          </motion.div>
          {p.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {p.images.map((src, i) => (
                <button key={src + i} onClick={() => setImg(i)} className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${i === img ? 'border-tico' : 'border-transparent opacity-70'}`} aria-label={`Image ${i + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="lg:pt-6">
          <p className="text-sm font-semibold text-tico">{p.brand}</p>
          <h1 className="display mt-2 text-[clamp(2rem,4vw,3.2rem)]">{p.name}</h1>
          <p className="lead mt-4">{p.summary}</p>
          <div className="mt-8 flex items-end gap-4">
            {p.priceOnRequest ? <p className="text-3xl font-extrabold text-tico" style={{ fontStretch: '112%' }}>Price on request</p> : (
              <>
                <p className="num text-4xl font-extrabold" style={{ fontStretch: '112%' }}>{naira(p.price)}</p>
                {off > 0 && <p className="num pb-1 text-lg text-ink/40 line-through">{naira(p.compareAt!)}</p>}
              </>
            )}
          </div>
          <p className={`mt-2 text-sm font-semibold ${p.stock > 0 ? 'text-leaf' : 'text-red-600'}`}>{p.stock > 0 ? (p.stock <= 5 ? `Only ${p.stock} left in stock` : 'In stock in Abuja') : 'Out of stock — ask about restock'}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            {!p.priceOnRequest && p.stock > 0 && (
              <>
                <div className="flex items-center rounded-full border border-line bg-white">
                  <button className="grid h-12 w-12 place-items-center" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease"><Minus size={16} /></button>
                  <span className="num w-8 text-center font-semibold">{qty}</span>
                  <button className="grid h-12 w-12 place-items-center" onClick={() => setQty(qty + 1)} aria-label="Increase"><Plus size={16} /></button>
                </div>
                <button onClick={() => add(p, qty)} className="btn-primary flex-1 sm:flex-none">Add to cart</button>
              </>
            )}
            {p.priceOnRequest && <Link href={`/contact/?product=${p.slug}`} className="btn-primary">Request a quotation</Link>}
            <a href={waLink(s.whatsapp, `Hello Tico Energy, I'm interested in ${p.name}.`)} target="_blank" rel="noreferrer" className="btn-ghost"><MessageCircle size={18} />Ask on WhatsApp</a>
          </div>

          <ul className="mt-8 grid gap-3 rounded-2xl bg-tico-mist p-5 text-[14px] sm:grid-cols-3">
            <li className="flex items-center gap-2"><ShieldCheck size={18} className="text-tico" />Manufacturer warranty</li>
            <li className="flex items-center gap-2"><Truck size={18} className="text-tico" />Nationwide delivery</li>
            <li className="flex items-center gap-2"><Wrench size={18} className="text-tico" />Installation available</li>
          </ul>

          <div className="mt-10">
            <h2 className="h3">Specifications</h2>
            <dl className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
              {p.specs.map(sp => (
                <div key={sp.label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 border-b border-line px-5 py-3.5 last:border-0">
                  <dt className="text-[14px] text-ink/60">{sp.label}</dt>
                  <dd className="font-mono text-[14px]">{sp.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[16px] leading-relaxed text-ink/75">{p.description}</p>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="bg-tico-mist py-16">
          <div className="wrap">
            <h2 className="h2 mb-8 !text-3xl">More {cat?.label.toLowerCase()}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map(r => <ProductCard key={r.id} p={r} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
