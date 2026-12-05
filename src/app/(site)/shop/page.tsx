'use client';
import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProductCard } from '@/components/ProductCard';
import { api } from '@/lib/store';
import { useAsync } from '@/lib/hooks';
import { CATEGORIES, type Category } from '@/lib/types';

export default function ShopPage() {
  return <Suspense><Shop /></Suspense>;
}

function Shop() {
  const params = useSearchParams();
  const router = useRouter();
  const cat = (params.get('c') as Category | null) ?? null;
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('featured');
  const { data, loading } = useAsync(() => api.products.list(), []);

  const list = useMemo(() => {
    let r = (data ?? []).filter(p => (!cat || p.category === cat) && (!q || (p.name + p.brand + p.summary).toLowerCase().includes(q.toLowerCase())));
    if (sort === 'low') r = [...r].sort((a, b) => (a.priceOnRequest ? 1e12 : a.price) - (b.priceOnRequest ? 1e12 : b.price));
    if (sort === 'high') r = [...r].sort((a, b) => (b.priceOnRequest ? 1e12 : b.price) - (a.priceOnRequest ? 1e12 : a.price));
    if (sort === 'featured') r = [...r].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
    return r;
  }, [data, cat, q, sort]);
  const setCat = (c: Category | null) => router.replace(c ? `/shop/?c=${c}` : '/shop/', { scroll: false });
  const current = CATEGORIES.find(c => c.id === cat);

  return (
    <>
      <section className="border-b border-line bg-tico-mist">
        <div className="wrap py-14 lg:py-20">
          <p className="kicker mb-4"><span className="h-2 w-2 rounded-full bg-flare" />Shop</p>
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">{current ? current.label : 'Solar equipment, in stock in Abuja.'}</h1>
          <p className="lead mt-4">{current ? current.blurb : 'Genuine SolarPro, Solis and Hailei equipment with manufacturer warranty. Buy components, or ask us to install the full system.'}</p>
        </div>
      </section>
      <section className="wrap py-10">
        <div className="sticky top-[72px] z-30 -mx-5 mb-8 border-b border-line bg-paper/90 px-5 py-4 backdrop-blur-xl sm:mx-0 sm:rounded-2xl sm:border sm:px-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              <Pill active={!cat} onClick={() => setCat(null)}>All</Pill>
              {CATEGORIES.map(c => <Pill key={c.id} active={cat === c.id} onClick={() => setCat(c.id)}>{c.label}</Pill>)}
            </div>
            <div className="flex gap-2">
              <label className="relative flex-1 lg:w-64">
                <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
                <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search products" className="field !rounded-full !py-2.5 !pl-10" aria-label="Search products" />
              </label>
              <label className="relative">
                <SlidersHorizontal size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
                <select value={sort} onChange={e => setSort(e.target.value)} className="field !w-auto appearance-none !rounded-full !py-2.5 !pl-10 !pr-5" aria-label="Sort">
                  <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
                </select>
              </label>
            </div>
          </div>
        </div>
        <p className="mb-5 text-sm text-ink/55">{loading ? 'Loading…' : `${list.length} product${list.length === 1 ? '' : 's'}`}</p>
        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading && Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-[460px] animate-pulse rounded-[22px] bg-white" />)}
          <AnimatePresence>
            {list.map(p => (
              <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
                <ProductCard p={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {!loading && !list.length && (
          <div className="rounded-3xl border border-dashed border-ink/20 p-16 text-center">
            <p className="text-lg font-semibold">Nothing matches that search.</p>
            <p className="mt-1 text-ink/60">Try another word, or ask us — we may have it in the warehouse.</p>
          </div>
        )}
      </section>
    </>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`min-h-[44px] shrink-0 rounded-full px-4 text-[14px] font-semibold transition ${active ? 'bg-ink text-white' : 'bg-white text-ink/70 ring-1 ring-line hover:text-ink'}`}>{children}</button>
  );
}
