'use client';
import { useState } from 'react';
import { Phone, MessageCircle, Mail, Trash2, Zap } from 'lucide-react';
import { api } from '@/lib/store';
import { useAsync } from '@/lib/hooks';
import { date, waLink } from '@/lib/format';
import type { Quote } from '@/lib/types';
import { PageHead, Panel, Badge, Confirm, Empty } from '@/components/admin/ui';

const ST: Quote['status'][] = ['new', 'contacted', 'won', 'lost'];

export default function QuotesAdmin() {
  const { data: items = [], reload, setData, loading } = useAsync(() => api.quotes.list(), []);
  const [filter, setFilter] = useState<'all' | Quote['status']>('all');
  const [del, setDel] = useState<Quote | null>(null);
  const list = items.filter(q => filter === 'all' || q.status === filter);
  const setStatus = async (q: Quote, status: Quote['status']) => {
    setData(items.map(x => x.id === q.id ? { ...x, status } : x));
    await api.quotes.save({ ...q, status });
  };
  const counts = Object.fromEntries(ST.map(s => [s, items.filter(q => q.status === s).length]));
  const won = counts.won || 0, closed = won + (counts.lost || 0);
  return (
    <>
      <PageHead title="Proposals & quote requests" sub={`${items.length} leads · ${counts.new || 0} new · win rate ${closed ? Math.round((won / closed) * 100) : 0}% of closed leads`} />
      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {(['all', ...ST] as const).map(s => <button key={s} onClick={() => setFilter(s)} className={`min-h-[40px] shrink-0 rounded-full px-4 text-[14px] font-semibold capitalize ${filter === s ? 'bg-ink text-white' : 'bg-white ring-1 ring-line'}`}>{s}{s !== 'all' && ` · ${counts[s] || 0}`}</button>)}
      </div>
      {!loading && !list.length ? <Panel><Empty title="No requests here" text="Proposal and quote requests from the website land here." /></Panel> : (
        <div className="grid gap-4 xl:grid-cols-2">
          {list.map(q => (
            <Panel key={q.id}>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[17px] font-bold">{q.organisation || q.name}</p>
                    {q.organisation && <p className="text-[14px] text-ink/70">{q.name}{q.role ? `, ${q.role}` : ''}</p>}
                    <p className="text-[13px] text-ink/55">{[q.segment, date(q.createdAt)].filter(Boolean).join(' · ')}</p>
                  </div>
                  <Badge v={q.status} />
                </div>
                {(q.reference || q.scope || q.locations || q.timeline || q.budget) && (
                  <dl className="mt-4 grid gap-x-4 gap-y-2 rounded-xl bg-tico-mist p-4 text-[14px] sm:grid-cols-[110px_minmax(0,1fr)]">
                    {([['Reference', q.reference], ['Scope', q.scope], ['Locations', q.locations], ['Timeline', q.timeline], ['Funding', q.budget]] as const).filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="contents"><dt className="text-ink/50">{k}</dt><dd className={k === 'Reference' ? 'font-mono font-semibold' : ''}>{v}</dd></div>
                    ))}
                  </dl>
                )}
                {!q.organisation && q.city && <p className="mt-3 text-[13px] text-ink/55">{q.city}</p>}
                <p className="mt-4 whitespace-pre-line text-[14px] leading-relaxed text-ink/80">{q.message}</p>
                {q.sizing && (
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-tico-mist p-3 text-center">
                    {[['Inverter', `${q.sizing.inverterKva} kVA`], ['Battery', `${q.sizing.batteryKwh} kWh`], ['Panels', `${q.sizing.panels} × 550 W`]].map(([k, v]) => (
                      <div key={k}><p className="text-[11px] text-ink/50">{k}</p><p className="num font-mono text-[14px] font-semibold">{v}</p></div>
                    ))}
                    <p className="col-span-3 flex items-center justify-center gap-1 text-[12px] text-ink/50"><Zap size={12} />{q.sizing.dailyKwh} kWh a day · {q.sizing.peakKw} kW peak</p>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <a href={`tel:${q.phone}`} className="chip min-h-[40px]"><Phone size={14} />{q.phone}</a>
                  <a href={waLink('234' + q.phone.replace(/^0/, '').replace(/\D/g, ''), `Hello ${q.name.split(' ')[0]}, this is Tico Energy following up on your quote request.`)} target="_blank" rel="noreferrer" className="chip min-h-[40px]"><MessageCircle size={14} />WhatsApp</a>
                  {q.email && <a href={`mailto:${q.email}`} className="chip min-h-[40px]"><Mail size={14} />Email</a>}
                  <select value={q.status} onChange={e => setStatus(q, e.target.value as Quote['status'])} className="field ml-auto !w-auto !py-2 capitalize" aria-label="Lead status">{ST.map(s => <option key={s} value={s}>{s}</option>)}</select>
                  <button onClick={() => setDel(q)} className="grid h-10 w-10 place-items-center text-ink/40 hover:text-red-600" aria-label="Delete"><Trash2 size={16} /></button>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      )}
      <Confirm open={!!del} text={`Delete the request from ${del?.name}?`} onNo={() => setDel(null)} onYes={async () => { await api.quotes.remove(del!.id); setDel(null); reload(); }} />
    </>
  );
}
