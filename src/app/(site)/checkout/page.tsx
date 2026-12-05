'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Check, Copy, Lock } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { api } from '@/lib/store';
import { useSettings } from '@/lib/hooks';
import { naira, waLink } from '@/lib/format';
import type { Order } from '@/lib/types';

export default function CheckoutPage() {
  const cart = useCart();
  const s = useSettings();
  const [c, setC] = useState({ name: '', phone: '', email: '', address: '', city: 'Abuja' });
  const [payment, setPayment] = useState<'transfer' | 'on-delivery'>('transfer');
  const [install, setInstall] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);

  const delivery = cart.lines.length ? s.deliveryFee : 0;
  const total = cart.subtotal + delivery;

  const place = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    const products = await api.products.list();
    const order: Order = {
      id: '', ref: 'TCO-' + Date.now().toString().slice(-6),
      items: cart.lines.map(l => { const p = products.find(x => x.id === l.id); return { productId: l.id, name: l.name, price: l.price, qty: l.qty, category: p?.category }; }),
      subtotal: cart.subtotal, delivery, total, paid: false, amountPaid: 0, status: 'pending', channel: 'online', payment,
      customer: c, note: install ? 'Customer requests installation.' : undefined, createdAt: 0,
    };
    try { const saved = await api.orders.save(order); setDone(saved); cart.clear(); }
    catch { setErr('We could not place the order. Please try again or order on WhatsApp.'); }
    finally { setBusy(false); }
  };

  if (done) return (
    <section className="wrap max-w-2xl py-20 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf/15 text-leaf"><Check size={32} /></span>
      <h1 className="display mt-6 text-4xl">Order placed.</h1>
      <p className="lead mx-auto mt-3">Reference <span className="font-mono font-semibold text-ink">{done.ref}</span>. We’ll call {done.customer.phone} to confirm delivery{install ? ' and installation' : ''}.</p>
      {done.payment === 'transfer' && (
        <div className="card mx-auto mt-8 max-w-md p-6 text-left">
          <p className="text-sm font-semibold text-ink/60">Pay by bank transfer</p>
          <p className="num mt-2 text-3xl font-extrabold">{naira(done.total)}</p>
          <dl className="mt-4 space-y-2 text-[15px]">
            <div className="flex justify-between"><dt className="text-ink/55">Bank</dt><dd className="font-semibold">{s.bank.name}</dd></div>
            <div className="flex justify-between"><dt className="text-ink/55">Account name</dt><dd className="font-semibold">{s.bank.accountName}</dd></div>
            <div className="flex items-center justify-between"><dt className="text-ink/55">Account number</dt>
              <dd className="flex items-center gap-2 font-mono font-semibold">{s.bank.accountNumber}
                <button onClick={() => navigator.clipboard?.writeText(s.bank.accountNumber).then(() => setCopied(true)).catch(() => {})} className="grid h-9 w-9 place-items-center rounded-lg bg-tico-mist" aria-label="Copy account number">{copied ? <Check size={14} /> : <Copy size={14} />}</button>
              </dd></div>
            <div className="flex justify-between"><dt className="text-ink/55">Narration</dt><dd className="font-mono font-semibold">{done.ref}</dd></div>
          </dl>
        </div>
      )}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <a className="btn-primary" target="_blank" rel="noreferrer" href={waLink(s.whatsapp, `Hello Tico Energy, I just placed order ${done.ref}.`)}>Send receipt on WhatsApp</a>
        <Link href="/shop/" className="btn-ghost">Continue shopping</Link>
      </div>
    </section>
  );

  if (!cart.lines.length) return (
    <section className="wrap py-28 text-center">
      <h1 className="display text-4xl">Your cart is empty.</h1>
      <Link href="/shop/" className="btn-blue mt-8">Go to shop</Link>
    </section>
  );

  return (
    <section className="wrap py-12 lg:py-16">
      <h1 className="display text-[clamp(2.2rem,4.6vw,3.6rem)]">Checkout</h1>
      <form onSubmit={place} className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <div className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
            <h2 className="h3 sm:col-span-2">Your details</h2>
            <div><label className="label" htmlFor="k-n">Full name</label><input id="k-n" required className="field" value={c.name} onChange={e => setC({ ...c, name: e.target.value })} /></div>
            <div><label className="label" htmlFor="k-p">Phone</label><input id="k-p" required inputMode="tel" className="field" value={c.phone} onChange={e => setC({ ...c, phone: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="k-e">Email (optional)</label><input id="k-e" type="email" className="field" value={c.email} onChange={e => setC({ ...c, email: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="k-a">Delivery address</label><input id="k-a" required className="field" value={c.address} onChange={e => setC({ ...c, address: e.target.value })} /></div>
            <div><label className="label" htmlFor="k-c">City</label><input id="k-c" required className="field" value={c.city} onChange={e => setC({ ...c, city: e.target.value })} /></div>
            <label className="flex items-center gap-3 self-end rounded-xl bg-tico-mist p-3 text-[15px] font-medium"><input type="checkbox" checked={install} onChange={e => setInstall(e.target.checked)} className="h-5 w-5 accent-[#1537A6]" />I also want installation</label>
          </div>
          <div className="card p-6 sm:p-8">
            <h2 className="h3">Payment</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {([['transfer', 'Bank transfer', 'Account details shown after you order.'], ['on-delivery', 'Pay on delivery', 'Transfer or POS when we deliver.']] as const).map(([k, t, d]) => (
                <label key={k} className={`cursor-pointer rounded-2xl border-2 p-4 transition ${payment === k ? 'border-tico bg-tico-sky' : 'border-line'}`}>
                  <input type="radio" name="pay" className="sr-only" checked={payment === k} onChange={() => setPayment(k)} />
                  <span className="block font-semibold">{t}</span><span className="mt-1 block text-[14px] text-ink/60">{d}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <aside className="card h-fit p-6 sm:p-8 lg:sticky lg:top-24">
          <h2 className="h3">Order summary</h2>
          <ul className="mt-4 divide-y divide-line">
            {cart.lines.map(l => <li key={l.id} className="flex justify-between gap-4 py-3 text-[15px]"><span>{l.qty} × {l.name}</span><span className="num font-semibold">{naira(l.qty * l.price)}</span></li>)}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[15px]">
            <div className="flex justify-between"><dt className="text-ink/60">Subtotal</dt><dd className="num">{naira(cart.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink/60">Delivery</dt><dd className="num">{naira(delivery)}</dd></div>
            {install && <div className="flex justify-between"><dt className="text-ink/60">Installation</dt><dd>Quoted after survey</dd></div>}
            <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><dt>Total</dt><dd className="num">{naira(total)}</dd></div>
          </dl>
          {err && <p className="mt-4 text-sm text-red-600">{err}</p>}
          <button disabled={busy} className="btn-primary mt-6 w-full"><Lock size={16} />{busy ? 'Placing order…' : 'Place order'}</button>
          <p className="mt-3 text-center text-[13px] text-ink/50">No payment is taken on this page.</p>
        </aside>
      </form>
    </section>
  );
}
