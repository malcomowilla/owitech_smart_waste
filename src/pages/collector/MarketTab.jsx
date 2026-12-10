// src/pages/collector/MarketTab.jsx  (collector dashboard tab)
// Add it to your collector tab bar as "Market" and render <MarketTab area={yourCountyOrTown} />
import React, { useState, useEffect, useCallback } from 'react';
import * as api from '../../api/collectorApi';

const CHIPS = [
  ['', 'All'], ['plastic', 'Plastic'], ['paper', 'Paper'], ['metal', 'Metal'],
  ['glass', 'Glass'], ['organic', 'Organic'], ['equipment', 'Equipment'],
];

const track = (id, kind) => api.trackMarket(id, kind).catch(() => {});

const toIntl = (p) => {
  const d = String(p).replace(/\D/g, '');
  return d.startsWith('0') ? `254${d.slice(1)}` : d.startsWith('254') ? d : `254${d}`;
};

function Card({ l }) {
  // a view is counted once per day per collector company, the server dedupes
  useEffect(() => { track(l.id, 'view'); }, [l.id]);
  return (
    <div className={`rounded-2xl border bg-white p-4 dark:bg-slate-900 ${l.sponsored ? 'border-emerald-300' : 'border-slate-200 dark:border-slate-800'}`}>
      {l.sponsored && <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-600">Sponsored</p>}
      <div className="flex items-start gap-3">
        {l.logo_url && <img src={l.logo_url} alt="" className="h-10 w-10 rounded-lg object-cover" />}
        <div className="min-w-0">
          <p className="font-semibold text-slate-900 dark:text-slate-100">{l.company}</p>
          <p className="text-sm text-slate-700 dark:text-slate-300">{l.title}{l.price ? `: KSh ${l.price}/${l.unit}` : ''}</p>
          <p className="text-xs text-slate-500">{l.areas || 'All areas'} · Verified buyer</p>
          {l.description && <p className="mt-1 text-xs text-slate-500">{l.description}</p>}
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <a href={`tel:${l.contact_phone}`} onClick={() => track(l.id, 'call')}
           className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">Call</a>
        <a href={`https://wa.me/${toIntl(l.whatsapp_phone)}`} target="_blank" rel="noreferrer" onClick={() => track(l.id, 'whatsapp')}
           className="rounded-lg border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700">WhatsApp</a>
        <button className="ml-auto text-xs text-slate-400 underline"
                onClick={() => { track(l.id, 'report'); alert('Thanks, we will check this buyer.'); }}>Report</button>
      </div>
    </div>
  );
}

export default function MarketTab({ area }) {
  const [material, setMaterial] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await api.fetchMarket({ material, area }));
    } catch (e) {
      setItems([]);
    } finally { setLoading(false); }
  }, [material, area]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CHIPS.map(([v, label]) => (
          <button key={v} onClick={() => setMaterial(v)}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${material === v ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
            {label}
          </button>
        ))}
      </div>
      {loading ? <p className="text-sm text-slate-400">Loading buyers…</p>
        : items.length === 0 ? <p className="text-sm text-slate-400">No buyers listed for this yet. Check back soon.</p>
        : items.map((l) => <Card key={l.id} l={l} />)}

      <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-center dark:border-slate-700">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Know a business that buys waste?</p>
        <p className="mt-1 text-xs text-slate-500">Tell them they can list their offer here and reach collectors.</p>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`List your recycling business on TakaCollect and reach garbage collectors directly: ${window.location.origin}/market/buyers`)}`}
          target="_blank" rel="noreferrer"
          className="mt-2 inline-block rounded-lg border border-emerald-600 px-4 py-2 text-sm font-semibold text-emerald-700"
        >
          Share on WhatsApp
        </a>
      </div>
    </div>
  );
}