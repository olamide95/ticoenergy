'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { TrendingUp, TrendingDown, ArrowRight, AlertTriangle, Plus } from 'lucide-react';
import { api } from '@/lib/store';
import { useAsync } from '@/lib/hooks';
import { naira, nairaShort, date } from '@/lib/format';
import { CATEGORIES, type Order, type Channel } from '@/lib/types';
const CH: Record<Channel, string> = { online: 'Online', 'walk-in': 'Walk-in', whatsapp: 'WhatsApp', phone: 'Phone' };
import { PageHead, Panel, Badge } from '@/components/admin/ui';

const PERIODS = { '30d': 30, '90d': 90, '12m': 365, all: 99999 } as const;
type Period = keyof typeof PERIODS;
const DAY = 864e5;

const counted = (o: Order) => o.status !== 'cancelled';
const cogs = (o: Order) => o.items.reduce((s, i) => s + (i.cost ?? i.price * 0.8) * i.qty, 0);

export default function Overview() {
  const [period, setPeriod] = useState<Period>('90d');
  const { data: orders = [], loading } = useAsync(() => api.orders.list(), []);
  const { data: products = [] } = useAsync(() => api.products.adminList(), []);
  const { data: quotes = [] } = useAsync(() => api.quotes.list(), []);

  const m = useMemo(() => {
    const now = Date.now(), span = PERIODS[period] * DAY;
    const inP = orders.filter(o => counted(o) && o.createdAt >= now - span);
    const prev = orders.filter(o => counted(o) && o.createdAt < now - span && o.createdAt >= now - 2 * span);
    const rev = (xs: Order[]) => xs.reduce((s, o) => s + o.amountPaid, 0);
    const booked = (xs: Order[]) => xs.reduce((s, o) => s + o.total, 0);
    const profit = (xs: Order[]) => xs.filter(o => o.paid).reduce((s, o) => s + (o.subtotal - cogs(o)), 0);
    const outstanding = orders.filter(o => counted(o) && o.amountPaid < o.total).reduce((s, o) => s + (o.total - o.amountPaid), 0);
    const pct = (a: number, b: number) => (b ? ((a - b) / b) * 100 : null);

    // series: weekly for 30/90d, monthly otherwise
    const monthly = period === '12m' || period === 'all';
    const buckets = new Map<string, { label: string; revenue: number; profit: number; t: number }>();
    const keyOf = (ms: number) => {
      const d = new Date(ms);
      if (monthly) return { k: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleDateString('en-NG', { month: 'short' }), t: new Date(d.getFullYear(), d.getMonth(), 1).getTime() };
      const w = new Date(ms - ((d.getDay() + 6) % 7) * DAY); w.setHours(0, 0, 0, 0);
      return { k: String(w.getTime()), label: w.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' }), t: w.getTime() };
    };
    const startT = period === 'all' ? Math.min(...orders.map(o => o.createdAt), now) : now - span;
    for (let t = startT; t <= now; t += monthly ? 28 * DAY : 7 * DAY) { const { k, label, t: tt } = keyOf(t); if (!buckets.has(k)) buckets.set(k, { label, revenue: 0, profit: 0, t: tt }); }
    { const { k, label, t } = keyOf(now); if (!buckets.has(k)) buckets.set(k, { label, revenue: 0, profit: 0, t }); }
    for (const o of inP) {
      const { k, label, t } = keyOf(o.createdAt);
      const b = buckets.get(k) ?? { label, revenue: 0, profit: 0, t };
      b.revenue += o.amountPaid; if (o.paid) b.profit += o.subtotal - cogs(o);
      buckets.set(k, b);
    }
    const series = Array.from(buckets.values()).sort((a, b) => a.t - b.t);

    const byCat = new Map<string, number>(); const byProd = new Map<string, { name: string; qty: number; rev: number }>(); const byCh = new Map<string, number>();
    for (const o of inP) {
      byCh.set(o.channel, (byCh.get(o.channel) ?? 0) + o.total);
      for (const i of o.items) {
        const c = i.category ?? products.find(p => p.id === i.productId)?.category ?? 'accessories';
        byCat.set(c, (byCat.get(c) ?? 0) + i.price * i.qty);
        const p = byProd.get(i.productId) ?? { name: i.name, qty: 0, rev: 0 }; p.qty += i.qty; p.rev += i.price * i.qty; byProd.set(i.productId, p);
      }
    }
    return {
      revenue: rev(inP), revD: pct(rev(inP), rev(prev)),
      booked: booked(inP),
      profit: profit(inP), profD: pct(profit(inP), profit(prev)),
      count: inP.length, countD: pct(inP.length, prev.length),
      aov: inP.length ? booked(inP) / inP.length : 0,
      outstanding, series,
      cats: Array.from(byCat.entries()).sort((a, b) => b[1] - a[1]),
      top: Array.from(byProd.values()).sort((a, b) => b.rev - a.rev).slice(0, 6),
      channels: Array.from(byCh.entries()).sort((a, b) => b[1] - a[1]),
    };
  }, [orders, products, period]);

  const lowStock = products.filter(p => !p.priceOnRequest && p.stock <= 5);
  const newQuotes = quotes.filter(q => q.status === 'new');
  const pending = orders.filter(o => o.status === 'pending');
  const catMax = Math.max(1, ...m.cats.map(c => c[1]));
  const chTotal = m.channels.reduce((s, c) => s + c[1], 0) || 1;

  return (
    <>
      <PageHead title="Overview" sub={loading ? 'Loading…' : `Cash received ${period === 'all' ? 'all time' : 'in the last ' + (period === '12m' ? '12 months' : period.replace('d', ' days'))}: ${naira(m.revenue)}`}
        actions={<>
          <div className="flex rounded-full border border-line bg-white p-1">
            {(Object.keys(PERIODS) as Period[]).map(p => <button key={p} onClick={() => setPeriod(p)} className={`min-h-[36px] rounded-full px-3.5 text-[13px] font-semibold ${period === p ? 'bg-ink text-white' : 'text-ink/60'}`}>{p === 'all' ? 'All' : p}</button>)}
          </div>
          <Link href="/admin/sales/?new=1" className="btn-primary !min-h-[44px]"><Plus size={16} />Record a sale</Link>
        </>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="Revenue received" value={naira(m.revenue)} delta={m.revD} strong />
        <Kpi label="Gross profit" value={naira(m.profit)} delta={m.profD} hint="Paid orders, sale price less cost" />
        <Kpi label="Orders" value={String(m.count)} delta={m.countD} />
        <Kpi label="Average order" value={naira(m.aov)} />
        <Kpi label="Outstanding balances" value={naira(m.outstanding)} hint="All open orders" warn={m.outstanding > 0} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Revenue and gross profit" className="xl:col-span-2">
          <div className="h-[320px] px-2 pb-4 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={m.series} margin={{ left: 8, right: 12, top: 4 }}>
                <CartesianGrid vertical={false} stroke="#0A143314" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#0A143399' }} interval="preserveStartEnd" minTickGap={16} />
                <YAxis tickFormatter={v => nairaShort(v)} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#0A143399' }} width={56} />
                <Tooltip cursor={{ fill: '#1537A60D' }} formatter={(v: number, n) => [naira(v), n === 'revenue' ? 'Revenue' : 'Gross profit']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #0A14331a', fontSize: 13 }} />
                <Bar dataKey="revenue" fill="#1537A6" radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={false} />
                <Line dataKey="profit" stroke="#FF6B1A" strokeWidth={2.5} dot={false} type="monotone" isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-5 border-t border-line px-5 py-3 text-[13px] text-ink/60">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-tico" />Revenue received</span>
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-flare" />Gross profit</span>
          </div>
        </Panel>

        <Panel title="Needs attention">
          <ul className="divide-y divide-line">
            <Att href="/admin/sales/?status=pending" n={pending.length} label="orders waiting for confirmation" />
            <Att href="/admin/quotes/" n={newQuotes.length} label="new proposal requests" />
            <Att href="/admin/products/" n={lowStock.length} label="products low on stock" warn />
          </ul>
          {lowStock.length > 0 && (
            <div className="border-t border-line p-5">
              <p className="mb-3 text-[13px] font-semibold text-ink/55">Low stock</p>
              <ul className="space-y-2">
                {lowStock.slice(0, 4).map(p => <li key={p.id} className="flex justify-between gap-3 text-[14px]"><span className="truncate">{p.name}</span><span className={`num font-mono font-semibold ${p.stock === 0 ? 'text-red-600' : 'text-amber-700'}`}>{p.stock}</span></li>)}
              </ul>
            </div>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Panel title="Sales by category">
          <ul className="space-y-4 p-5">
            {m.cats.length === 0 && <li className="text-sm text-ink/50">No sales in this period.</li>}
            {m.cats.map(([c, v]) => (
              <li key={c}>
                <div className="mb-1.5 flex justify-between gap-3 text-[14px]"><span>{CATEGORIES.find(x => x.id === c)?.label ?? c}</span><span className="num font-semibold">{nairaShort(v)}</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-tico-mist"><div className="h-full rounded-full bg-tico" style={{ width: `${(v / catMax) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Top products">
          <table className="w-full table-fixed text-[14px]">
            <thead><tr className="text-left text-[12px] text-ink/50"><th className="w-[58%] px-5 py-2 font-semibold">Product</th><th className="px-2 py-2 text-right font-semibold">Units</th><th className="px-5 py-2 text-right font-semibold">Sales</th></tr></thead>
            <tbody>{m.top.map(p => <tr key={p.name} className="border-t border-line"><td className="max-w-0 truncate px-5 py-2.5">{p.name}</td><td className="num px-2 py-2.5 text-right font-mono">{p.qty}</td><td className="num px-5 py-2.5 text-right font-semibold">{nairaShort(p.rev)}</td></tr>)}</tbody>
          </table>
        </Panel>
        <Panel title="Where sales come from">
          <div className="p-5">
            <div className="flex h-3 overflow-hidden rounded-full">
              {m.channels.map(([c, v], i) => <div key={c} style={{ width: `${(v / chTotal) * 100}%`, background: ['#1537A6', '#FF6B1A', '#2E9E4F', '#8EA6F0'][i % 4] }} />)}
            </div>
            <ul className="mt-5 space-y-3">
              {m.channels.map(([c, v], i) => (
                <li key={c} className="flex items-center justify-between gap-3 text-[14px]">
                  <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: ['#1537A6', '#FF6B1A', '#2E9E4F', '#8EA6F0'][i % 4] }} />{CH[c as Channel]}</span>
                  <span className="num font-semibold">{Math.round((v / chTotal) * 100)}% · {nairaShort(v)}</span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      <Panel title="Recent orders" className="mt-4" action={<Link href="/admin/sales/" className="flex items-center gap-1 text-sm font-semibold text-tico">All orders <ArrowRight size={14} /></Link>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-[14px]">
            <thead><tr className="text-left text-[12px] text-ink/50"><th className="px-5 py-2.5 font-semibold">Order</th><th className="px-3 font-semibold">Customer</th><th className="px-3 font-semibold">Date</th><th className="px-3 font-semibold">Status</th><th className="px-3 font-semibold">Payment</th><th className="px-5 text-right font-semibold">Total</th></tr></thead>
            <tbody>
              {orders.slice(0, 7).map(o => (
                <tr key={o.id} className="border-t border-line">
                  <td className="px-5 py-3 font-mono text-[13px]">{o.ref}</td>
                  <td className="px-3">{o.customer.name}<span className="block text-[12px] text-ink/50">{o.customer.city}</span></td>
                  <td className="whitespace-nowrap px-3 text-ink/60">{date(o.createdAt)}</td>
                  <td className="px-3"><Badge v={o.status} /></td>
                  <td className="px-3"><Badge v={o.paid ? 'paid' : o.amountPaid > 0 ? 'partial' : 'unpaid'} /></td>
                  <td className="num px-5 text-right font-semibold">{naira(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

function Kpi({ label, value, delta, hint, strong, warn }: { label: string; value: string; delta?: number | null; hint?: string; strong?: boolean; warn?: boolean }) {
  return (
    <div className={`rounded-2xl border p-5 ${strong ? 'border-tico bg-tico text-white' : 'border-line bg-white'}`}>
      <p className={`text-[13px] font-semibold ${strong ? 'text-white/70' : 'text-ink/55'}`}>{label}</p>
      <p className={`num mt-2 text-[clamp(20px,1.6vw,26px)] font-extrabold leading-none ${warn ? 'text-[#B44200]' : ''}`} style={{ fontStretch: '110%' }}>{value}</p>
      {delta !== undefined && delta !== null && (
        <p className={`mt-2 flex items-center gap-1 text-[13px] font-semibold ${strong ? 'text-white/85' : delta >= 0 ? 'text-leaf' : 'text-red-600'}`}>
          {delta >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}{Math.abs(delta).toFixed(0)}% vs previous period
        </p>
      )}
      {hint && <p className={`mt-2 text-[12px] ${strong ? 'text-white/60' : 'text-ink/45'}`}>{hint}</p>}
    </div>
  );
}

function Att({ href, n, label, warn }: { href: string; n: number; label: string; warn?: boolean }) {
  return (
    <li><Link href={href} className="flex items-center gap-4 px-5 py-4 transition hover:bg-tico-mist">
      <span className={`num grid h-11 w-11 place-items-center rounded-xl text-lg font-extrabold ${n ? (warn ? 'bg-amber-100 text-amber-800' : 'bg-flare-soft text-[#B44200]') : 'bg-ink/5 text-ink/40'}`}>{n}</span>
      <span className="flex-1 text-[14px] font-medium">{label}</span>
      {warn && n > 0 ? <AlertTriangle size={16} className="text-amber-600" /> : <ArrowRight size={16} className="text-ink/30" />}
    </Link></li>
  );
}
