'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Plus, ArrowUpRight } from 'lucide-react';
import type { Product } from '@/lib/types';
import { CATEGORIES } from '@/lib/types';
import { naira } from '@/lib/format';
import { useCart } from '@/lib/cart';
import { ProductArt } from './ProductArt';

export function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const href = `/shop/item/?slug=${p.slug}`;
  const off = p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  const cat = CATEGORIES.find(c => c.id === p.category)?.label;
  return (
    <motion.article whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className="group relative flex flex-col overflow-hidden rounded-[22px] border border-line bg-white shadow-plate">
      <Link href={href} className="relative block aspect-[4/4.2] overflow-hidden bg-tico-mist">
        {p.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.images[0]} alt={p.name} loading="lazy" className={`h-full w-full transition duration-700 group-hover:scale-[1.06] ${p.category === 'storage' && p.images[0].includes('bess') ? 'bg-white object-contain p-4' : 'object-cover'}`} />
        ) : (
          <ProductArt category={p.category} className="h-full w-full p-6 transition duration-700 group-hover:scale-105" />
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {off > 0 && <span className="rounded-full bg-flare px-2.5 py-1 text-xs font-bold text-white">−{off}%</span>}
          {p.stock > 0 && p.stock <= 5 && <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold backdrop-blur">Only {p.stock} left</span>}
        </div>
        <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 opacity-0 backdrop-blur transition group-hover:opacity-100"><ArrowUpRight size={16} /></span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[13px] font-medium text-ink/50">{p.brand} · {cat}</p>
        <h3 className="mt-1 text-[17px] font-bold leading-snug" style={{ fontStretch: '106%' }}>
          <Link href={href} className="hover:text-tico">{p.name}</Link>
        </h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.specs.slice(0, 2).map(s => (
            <span key={s.label} className="rounded-md bg-tico-mist px-2 py-0.5 font-mono text-[12px] text-tico-deep">{s.value}</span>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          {p.priceOnRequest ? (
            <p className="text-[15px] font-semibold text-tico">Price on request</p>
          ) : (
            <div>
              {off > 0 && <p className="num text-[13px] text-ink/40 line-through">{naira(p.compareAt!)}</p>}
              <p className="num text-xl font-extrabold" style={{ fontStretch: '108%' }}>{naira(p.price)}</p>
            </div>
          )}
          {p.priceOnRequest ? (
            <Link href={`/contact/?product=${p.slug}`} className="btn-ghost !min-h-[44px] !px-4 text-sm">Get quote</Link>
          ) : (
            <button onClick={() => add(p)} disabled={p.stock < 1} aria-label={`Add ${p.name} to cart`}
              className="grid h-11 w-11 place-items-center rounded-full bg-tico text-white transition hover:scale-105 hover:bg-tico-deep disabled:bg-ink/20">
              <Plus size={20} />
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
