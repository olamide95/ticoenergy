'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, Search, Download, Trash2, Phone, MessageCircle, Minus } from 'lucide-react';
import { api } from '@/lib/store';
import { useAsync } from '@/lib/hooks';
import { naira, date, waLink } from '@/lib/format';
import type { Channel, Order, OrderStatus, Product } from '@/lib/types';
import { PageHead, Panel, Badge, Drawer, F, Toggle, Confirm, Empty, toCSV, downloadCSV } from '@/components/admin/ui';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'delivered', 'installed', 'cancelled'];
const CH: Record<Channel, string> = { online: 'Online', 'walk-in': 'Walk-in', whatsapp: 'WhatsApp', phone: 'Phone' };
const LIVE: OrderStatus[] = ['confirmed', 'delivered', 'installed'];

/** Deduct stock once, the first time an order is confirmed / fulfilled. */
async function applyStock(o: Order, products: Product[]) {
  if (o.stockApplied || !LIVE.includes(o.status)) return o;
  for (const i of o.items) {
    const p = products.find(x => x.id === i.productId);
    if (p && !p.priceOnRequest) await api.products.save({ ...p, stock: Math.max(0, p.stock - i.qty) });
  }
  return { ...o, stockApplied: true };
}

export default function SalesPage() { return <Suspense><Sales /></Suspense>; }

function Sales() {
  const params = useSearchParams();
  const { data: orders = [], reload, loading } = useAsync(() => api.orders.list(), []);
  const { data: products = [], reload: reloadP } = useAsync(() => api.products.adminList(), []);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<string>(params.get('status') || 'all');
  const [pay, setPay] = useState('all');
  const [edit, setEdit] = useState<Order | null>(null);
  const [creating, setCreating] = useState(false);
  const [del, setDel] = useState<Order | null>(null);
  const [page, setPage] = useState(1);
  useEffect(() => { if (params.get('new')) setCreating(true); }, [params]);

  const list = useMemo(() => orders.filter(o =>
    (status === 'all' || o.status === status) &&
    (pay === 'all' || (pay === 'paid' ? o.paid : !o.paid)) &&
    (!q || `${o.ref} ${o.customer.name} ${o.customer.phone} ${o.customer.city}`.toLowerCase().includes(q.toLowerCase()))), [orders, q, status, pay]);
  const shown = list.slice(0, page * 40);
  const totals = list.filter(o => o.status !== 'cancelled').reduce((a, o) => ({ total: a.total + o.total, paid: a.paid + o.amountPaid }), { total: 0, paid: 0 });

  const exportCsv = () => downloadCSV(`tico-orders-${new Date().toISOString().slice(0, 10)}.csv`, toCSV([
    ['Ref', 'Date', 'Customer', 'Phone', 'City', 'Channel', 'Status', 'Items', 'Subtotal', 'Delivery', 'Total', 'Amount paid', 'Balance'],
    ...list.map(o => [o.ref, new Date(o.createdAt).toLocaleDateString('en-NG'), o.customer.name, o.customer.phone, o.customer.city ?? '', o.channel, o.status,
      o.items.map(i => `${i.qty}x ${i.name}`).join('; '), o.subtotal, o.delivery, o.total, o.amountPaid, o.total - o.amountPaid]),
  ]));

  return (
    <>
      <PageHead title="Sales & orders" sub={`${list.length} orders · ${naira(totals.total)} booked · ${naira(totals.paid)} received · ${naira(totals.total - totals.paid)} outstanding`}
        actions={<>
          <button onClick={exportCsv} className="btn-ghost !min-h-[44px]"><Download size={16} />Export CSV</button>
          <button onClick={() => setCreating(true)} className="btn-primary !min-h-[44px]"><Plus size={16} />Record a sale</button>
        </>} />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row">
          <label className="relative flex-1"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by ref, name, phone or city" className="field !py-2.5 !pl-10" aria-label="Search orders" /></label>
          <select value={status} onChange={e => setStatus(e.target.value)} className="field !w-auto !py-2.5" aria-label="Status">
            <option value="all">All statuses</option>{STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
          <select value={pay} onChange={e => setPay(e.target.value)} className="field !w-auto !py-2.5" aria-label="Payment">
            <option value="all">Paid and unpaid</option><option value="paid">Paid</option><option value="unpaid">Not fully paid</option>
          </select>
        </div>
        {!loading && !list.length ? <Empty title="No orders match" text="Change the filters, or record an offline sale." /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-[14px]">
              <thead><tr className="text-left text-[12px] text-ink/50"><th className="px-5 py-3 font-semibold">Order</th><th className="px-3 font-semibold">Customer</th><th className="px-3 font-semibold">Items</th><th className="px-3 font-semibold">Channel</th><th className="px-3 font-semibold">Status</th><th className="px-3 font-semibold">Payment</th><th className="px-5 text-right font-semibold">Total</th></tr></thead>
              <tbody>
                {shown.map(o => (
                  <tr key={o.id} onClick={() => setEdit(o)} className="cursor-pointer border-t border-line transition hover:bg-tico-mist">
                    <td className="px-5 py-3"><span className="font-mono text-[13px] font-semibold">{o.ref}</span><span className="block text-[12px] text-ink/50">{date(o.createdAt)}</span></td>
                    <td className="px-3">{o.customer.name}<span className="block text-[12px] text-ink/50">{o.customer.phone}</span></td>
                    <td className="max-w-[220px] truncate px-3 text-ink/70">{o.items.map(i => `${i.qty}× ${i.name}`).join(', ')}</td>
                    <td className="px-3 text-ink/70">{CH[o.channel]}</td>
                    <td className="px-3"><Badge v={o.status} /></td>
                    <td className="px-3"><Badge v={o.paid ? 'paid' : o.amountPaid > 0 ? 'partial' : 'unpaid'} /></td>
                    <td className="num px-5 text-right font-semibold">{naira(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length < list.length && <div className="border-t border-line p-4 text-center"><button onClick={() => setPage(p => p + 1)} className="btn-ghost !min-h-[44px]">Show more</button></div>}
          </div>
        )}
      </Panel>

      <EditOrder order={edit} onClose={() => setEdit(null)} onDelete={o => { setEdit(null); setDel(o); }}
        onSave={async o => { const withStock = await applyStock(o, products); await api.orders.save(withStock); setEdit(null); reload(); reloadP(); }} />
      <NewSale open={creating} products={products} onClose={() => setCreating(false)}
        onSave={async o => { const withStock = await applyStock(o, products); await api.orders.save(withStock); setCreating(false); reload(); reloadP(); }} />
      <Confirm open={!!del} text={`Delete order ${del?.ref}? This cannot be undone.`} onNo={() => setDel(null)} onYes={async () => { await api.orders.remove(del!.id); setDel(null); reload(); }} />
    </>
  );
}

function EditOrder({ order, onClose, onSave, onDelete }: { order: Order | null; onClose: () => void; onSave: (o: Order) => Promise<void>; onDelete: (o: Order) => void }) {
  const [o, setO] = useState<Order | null>(order);
  const [busy, setBusy] = useState(false);
  useEffect(() => setO(order), [order]);
  if (!o) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const balance = o.total - o.amountPaid;
  return (
    <Drawer open={!!order} onClose={onClose} title={`Order ${o.ref}`}
      footer={<>
        <button onClick={() => onDelete(o)} className="mr-auto grid h-11 w-11 place-items-center rounded-full text-red-600 hover:bg-red-50" aria-label="Delete order"><Trash2 size={18} /></button>
        <button onClick={onClose} className="btn-ghost !min-h-[44px]">Cancel</button>
        <button disabled={busy} onClick={async () => { setBusy(true); await onSave(o); setBusy(false); }} className="btn-blue !min-h-[44px]">{busy ? 'Saving…' : 'Save changes'}</button>
      </>}>
      <div className="rounded-2xl bg-tico-mist p-4">
        <p className="font-semibold">{o.customer.name}</p>
        <p className="text-[14px] text-ink/60">{[o.customer.address, o.customer.city].filter(Boolean).join(', ')}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={`tel:${o.customer.phone}`} className="chip min-h-[40px]"><Phone size={14} />{o.customer.phone}</a>
          <a href={waLink('234' + o.customer.phone.replace(/^0/, '').replace(/\D/g, ''), `Hello ${o.customer.name.split(' ')[0]}, this is Tico Energy about your order ${o.ref}.`)} target="_blank" rel="noreferrer" className="chip min-h-[40px]"><MessageCircle size={14} />WhatsApp</a>
          {o.customer.email && <a href={`mailto:${o.customer.email}`} className="chip min-h-[40px]">{o.customer.email}</a>}
        </div>
        <p className="mt-3 text-[13px] text-ink/50">Placed {date(o.createdAt)} · {o.channel} · pays by {o.payment.replace('-', ' ')}</p>
        {o.note && <p className="mt-2 text-[14px]">{o.note}</p>}
      </div>
      <table className="mt-6 w-full text-[14px]">
        <tbody>
          {o.items.map(i => <tr key={i.productId} className="border-b border-line"><td className="py-2.5">{i.qty} × {i.name}</td><td className="num py-2.5 text-right">{naira(i.price * i.qty)}</td></tr>)}
          <tr><td className="py-2 text-ink/60">Delivery</td><td className="num text-right">{naira(o.delivery)}</td></tr>
          <tr className="font-bold"><td className="py-2">Total</td><td className="num text-right">{naira(o.total)}</td></tr>
        </tbody>
      </table>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <F label="Status">
          <select value={o.status} onChange={e => setO({ ...o, status: e.target.value as OrderStatus })} className="field capitalize">{STATUSES.map(s => <option key={s} value={s}>{s}</option>)}</select>
        </F>
        <F label="Amount received (₦)" hint={balance > 0 ? `Balance ${naira(balance)}` : 'Fully paid'}>
          <input type="number" min={0} value={o.amountPaid} onChange={e => { const v = Math.max(0, +e.target.value); setO({ ...o, amountPaid: v, paid: v >= o.total }); }} className="field font-mono" />
        </F>
        <div className="sm:col-span-2"><Toggle checked={o.paid} onChange={v => setO({ ...o, paid: v, amountPaid: v ? o.total : o.amountPaid })} label="Marked as fully paid" /></div>
        <F label="Internal note" className="sm:col-span-2"><textarea rows={3} value={o.note ?? ''} onChange={e => setO({ ...o, note: e.target.value })} className="field" /></F>
      </div>
      {!o.stockApplied && <p className="mt-4 text-[13px] text-ink/50">Stock is deducted automatically when this order is confirmed, delivered or installed.</p>}
    </Drawer>
  );
}

function NewSale({ open, onClose, onSave, products }: { open: boolean; onClose: () => void; onSave: (o: Order) => Promise<void>; products: Product[] }) {
  const blank = () => ({ items: [] as { id: string; qty: number; price: number }[], name: '', phone: '', city: 'Abuja', channel: 'walk-in' as Channel, payment: 'transfer' as Order['payment'], delivery: 0, paid: true, status: 'delivered' as OrderStatus, note: '' });
  const [s, setS] = useState(blank);
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setS(blank()); }, [open]);
  const subtotal = s.items.reduce((a, i) => a + i.price * i.qty, 0);
  const total = subtotal + s.delivery;
  const add = (id: string) => { const p = products.find(x => x.id === id); if (!p) return; setS(x => ({ ...x, items: x.items.find(i => i.id === id) ? x.items.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i) : [...x.items, { id, qty: 1, price: p.price }] })); setPick(''); };
  const save = async () => {
    setBusy(true);
    await onSave({
      id: '', ref: 'TCO-' + Date.now().toString().slice(-6),
      items: s.items.map(i => { const p = products.find(x => x.id === i.id)!; return { productId: i.id, name: p.name, price: i.price, cost: p.cost, qty: i.qty, category: p.category }; }),
      subtotal, delivery: s.delivery, total, paid: s.paid, amountPaid: s.paid ? total : 0, status: s.status, channel: s.channel, payment: s.payment,
      customer: { name: s.name || 'Walk-in customer', phone: s.phone, city: s.city }, note: s.note || undefined, createdAt: 0,
    });
    setBusy(false);
  };
  return (
    <Drawer open={open} onClose={onClose} title="Record a sale" wide
      footer={<><p className="num mr-auto text-lg font-bold">{naira(total)}</p><button onClick={onClose} className="btn-ghost !min-h-[44px]">Cancel</button><button disabled={busy || !s.items.length} onClick={save} className="btn-primary !min-h-[44px]">{busy ? 'Saving…' : 'Save sale'}</button></>}>
      <p className="mb-5 text-[14px] text-ink/60">For sales made in the office, by phone or on WhatsApp. They count toward revenue and reduce stock.</p>
      <F label="Add products">
        <select value={pick} onChange={e => add(e.target.value)} className="field">
          <option value="">Choose a product…</option>
          {products.map(p => <option key={p.id} value={p.id}>{p.name} — {p.priceOnRequest ? 'quoted' : naira(p.price)} ({p.stock} in stock)</option>)}
        </select>
      </F>
      {s.items.length > 0 && (
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {s.items.map(i => { const p = products.find(x => x.id === i.id)!; return (
            <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 sm:grid-cols-[minmax(0,1fr)_120px_140px_40px]">
              <span className="text-[14px] font-medium">{p.name}</span>
              <div className="flex items-center justify-self-end rounded-full border border-line">
                <button className="grid h-9 w-9 place-items-center" onClick={() => setS(x => ({ ...x, items: x.items.map(y => y.id === i.id ? { ...y, qty: Math.max(1, y.qty - 1) } : y) }))} aria-label="Fewer"><Minus size={13} /></button>
                <span className="num w-7 text-center font-mono text-sm">{i.qty}</span>
                <button className="grid h-9 w-9 place-items-center" onClick={() => setS(x => ({ ...x, items: x.items.map(y => y.id === i.id ? { ...y, qty: y.qty + 1 } : y) }))} aria-label="More"><Plus size={13} /></button>
              </div>
              <input type="number" value={i.price} onChange={e => setS(x => ({ ...x, items: x.items.map(y => y.id === i.id ? { ...y, price: +e.target.value } : y) }))} className="field !py-2 text-right font-mono" aria-label="Unit price" />
              <button onClick={() => setS(x => ({ ...x, items: x.items.filter(y => y.id !== i.id) }))} className="grid h-9 w-9 place-items-center text-ink/40 hover:text-red-600" aria-label="Remove"><Trash2 size={15} /></button>
            </li>); })}
        </ul>
      )}
      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        <F label="Customer name"><input value={s.name} onChange={e => setS({ ...s, name: e.target.value })} className="field" placeholder="Walk-in customer" /></F>
        <F label="Phone"><input value={s.phone} onChange={e => setS({ ...s, phone: e.target.value })} className="field" inputMode="tel" /></F>
        <F label="City"><input value={s.city} onChange={e => setS({ ...s, city: e.target.value })} className="field" /></F>
        <F label="Channel"><select value={s.channel} onChange={e => setS({ ...s, channel: e.target.value as Channel })} className="field"><option value="walk-in">Walk-in</option><option value="phone">Phone</option><option value="whatsapp">WhatsApp</option><option value="online">Online</option></select></F>
        <F label="Payment method"><select value={s.payment} onChange={e => setS({ ...s, payment: e.target.value as Order['payment'] })} className="field"><option value="transfer">Transfer</option><option value="cash">Cash</option><option value="pos">POS</option><option value="on-delivery">On delivery</option></select></F>
        <F label="Delivery / installation (₦)"><input type="number" min={0} value={s.delivery} onChange={e => setS({ ...s, delivery: +e.target.value })} className="field font-mono" /></F>
        <F label="Status"><select value={s.status} onChange={e => setS({ ...s, status: e.target.value as OrderStatus })} className="field capitalize">{STATUSES.filter(x => x !== 'cancelled').map(x => <option key={x} value={x}>{x}</option>)}</select></F>
        <div className="flex items-end sm:col-span-2"><Toggle checked={s.paid} onChange={v => setS({ ...s, paid: v })} label="Payment received in full" /></div>
        <F label="Note" className="sm:col-span-3"><input value={s.note} onChange={e => setS({ ...s, note: e.target.value })} className="field" /></F>
      </div>
    </Drawer>
  );
}
