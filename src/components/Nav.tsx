'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ShoppingBag, Phone, Minus, Plus, Trash2 } from 'lucide-react';
import { Logo } from './Logo';
import { useCart } from '@/lib/cart';
import { useSettings } from '@/lib/hooks';
import { naira } from '@/lib/format';

const LINKS = [
  { href: '/government/', label: 'Government & projects' },
  { href: '/#solutions', label: 'Solutions' },
  { href: '/shop/', label: 'Shop' },
  { href: '/projects/', label: 'Projects' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cart = useCart();
  const s = useSettings();

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 12);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  useEffect(() => setOpen(false), [path]);

  return (
    <>
      {s.promo.active && s.promo.text && (
        <div className="bg-tico-night text-white">
          <div className="wrap flex min-h-[38px] items-center justify-center gap-3 py-1.5 text-center text-[13px]">
            <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-flare" />
            <span className="text-white/85">{s.promo.text}</span>
            <Link href="/government/#proposal" className="hidden font-semibold text-flare underline-offset-4 hover:underline sm:inline">Send an RFQ</Link>
          </div>
        </div>
      )}
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-line bg-paper/85 backdrop-blur-xl' : 'bg-transparent'}`}>
        <div className="wrap flex h-[72px] items-center justify-between gap-4">
          <Link href="/" aria-label="Tico Energy home"><Logo /></Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {LINKS.map(l => {
              const active = l.href !== '/#solutions' && path?.startsWith(l.href.replace(/\/$/, ''));
              return (
                <Link key={l.href} href={l.href} className={`relative rounded-full px-3.5 py-2 text-[15px] font-medium transition hover:text-tico ${active ? 'text-tico' : 'text-ink/75'}`}>
                  {l.label}
                  {active && <motion.span layoutId="nav-dot" className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-flare" />}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="hidden items-center gap-2 pr-2 text-sm font-semibold text-ink/80 xl:flex">
              <Phone size={16} className="text-tico" /><span className="num">{s.phone}</span>
            </a>
            <button onClick={() => cart.setOpen(true)} className="relative grid h-11 w-11 place-items-center rounded-full border border-line bg-white transition hover:border-ink/30" aria-label="Open cart">
              <ShoppingBag size={19} />
              {cart.count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-flare px-1 text-[11px] font-bold text-white">{cart.count}</span>}
            </button>
            <Link href="/government/#proposal" className="btn-primary hidden !min-h-[44px] sm:inline-flex">Request a proposal</Link>
            <button onClick={() => setOpen(o => !o)} className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white lg:hidden" aria-label="Menu">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-line bg-paper lg:hidden">
              <div className="wrap flex flex-col py-4">
                {LINKS.map(l => <Link key={l.href} href={l.href} className="border-b border-line py-3.5 text-lg font-semibold" style={{ fontStretch: '110%' }}>{l.label}</Link>)}
                <Link href="/government/#proposal" className="btn-primary mt-5">Request a proposal</Link>
                <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="btn-ghost mt-3"><Phone size={16} />{s.phone}</a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <CartDrawer />
    </>
  );
}

function CartDrawer() {
  const c = useCart();
  return (
    <AnimatePresence>
      {c.open && (
        <>
          <motion.div className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => c.setOpen(false)} />
          <motion.aside className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col bg-paper shadow-2xl"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}>
            <div className="flex items-center justify-between border-b border-line p-5">
              <h2 className="text-xl font-bold" style={{ fontStretch: '112%' }}>Your cart</h2>
              <button onClick={() => c.setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink/5" aria-label="Close cart"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {c.lines.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <ShoppingBag className="mx-auto mb-4 text-ink/20" size={48} />
                    <p className="font-semibold">Your cart is empty</p>
                    <p className="mt-1 text-sm text-ink/50">Need it installed, or buying in bulk? Ask for a proposal.</p>
                    <Link href="/shop/" onClick={() => c.setOpen(false)} className="btn-blue mt-5">Browse the shop</Link>
                  </div>
                </div>
              ) : (
                <ul className="space-y-4">
                  {c.lines.map(l => (
                    <li key={l.id} className="flex gap-4 rounded-2xl border border-line bg-white p-3">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-tico-mist">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}
                      </div>
                      <div className="flex flex-1 flex-col">
                        <p className="text-[15px] font-semibold leading-tight">{l.name}</p>
                        <p className="num mt-1 text-sm text-ink/60">{naira(l.price)}</p>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-line">
                            <button className="grid h-9 w-9 place-items-center" onClick={() => c.setQty(l.id, l.qty - 1)} aria-label="Decrease"><Minus size={14} /></button>
                            <span className="num w-7 text-center text-sm font-semibold">{l.qty}</span>
                            <button className="grid h-9 w-9 place-items-center" onClick={() => c.setQty(l.id, l.qty + 1)} aria-label="Increase"><Plus size={14} /></button>
                          </div>
                          <button onClick={() => c.setQty(l.id, 0)} className="grid h-9 w-9 place-items-center text-ink/40 hover:text-red-600" aria-label="Remove"><Trash2 size={16} /></button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {c.lines.length > 0 && (
              <div className="border-t border-line p-5">
                <div className="flex justify-between text-[15px]"><span className="text-ink/60">Subtotal</span><span className="num font-bold">{naira(c.subtotal)}</span></div>
                <p className="mt-1 text-[13px] text-ink/50">Delivery and installation are confirmed at checkout.</p>
                <Link href="/checkout/" onClick={() => c.setOpen(false)} className="btn-primary mt-4 w-full">Checkout</Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
