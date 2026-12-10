// src/components/market/BuyerPortal.jsx
// Public page for buyers (recyclers, compost makers, NGOs, equipment sellers).
// Route it at e.g. /market/buyers  (add a plain <Route path="/market/buyers" element={<BuyerPortal />} />)
import React, { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const MATERIALS = ['plastic', 'paper', 'metal', 'glass', 'organic', 'equipment', 'transport', 'other'];
const TYPES = ['recycler', 'organic', 'equipment', 'transport', 'ngo', 'other'];
const PLANS = { standard: 2000, featured: 5000 };
const STATUS_STYLE = {
  awaiting_payment: 'bg-amber-100 text-amber-700',
  pending_review: 'bg-blue-100 text-blue-700',
  approved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-red-100 text-red-700',
  paused: 'bg-slate-200 text-slate-600',
  expired: 'bg-slate-200 text-slate-600',
};

const api = async (url, method = 'GET', body) => {
  const res = await fetch(url, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.errors?.join(', ') || data?.error || 'Something went wrong');
  return data;
};

const input = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none';

function AuthForm({ onDone }) {
  const [mode, setMode] = useState('signup');
  const [f, setF] = useState({ buyer_type: 'recycler' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const buyer = await api(`/api/market/buyers/${mode === 'signup' ? 'signup' : 'login'}`, 'POST', f);
      onDone(buyer);
    } catch (err) { toast.error(err.message); }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-6">
      <h2 className="text-xl font-bold">{mode === 'signup' ? 'Reach garbage collectors' : 'Buyer login'}</h2>
      {mode === 'signup' && (
        <>
          <input className={input} placeholder="Company / organisation name" onChange={set('company_name')} required />
          <input className={input} placeholder="Contact person" onChange={set('contact_name')} />
          <select className={input} value={f.buyer_type} onChange={set('buyer_type')}>
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input className={input} placeholder="Phone (07xx...)" onChange={set('phone_number')} required />
        </>
      )}
      <input className={input} type="email" placeholder="Email" onChange={set('email')} required />
      <input className={input} type="password" placeholder="Password (8+ characters)" onChange={set('password')} required />
      <button className="w-full rounded-lg bg-emerald-600 py-2 font-semibold text-white hover:bg-emerald-700">
        {mode === 'signup' ? 'Create buyer account' : 'Log in'}
      </button>
      <button type="button" className="w-full text-sm text-slate-500" onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}>
        {mode === 'signup' ? 'Already have an account? Log in' : 'New here? Sign up'}
      </button>
    </form>
  );
}

function ListingForm({ onCreated }) {
  const [f, setF] = useState({ material: 'plastic', unit: 'kg', plan: 'standard' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/market/my_listings', 'POST', f);
      toast.success('Listing created. Pay to send it for review.');
      onCreated();
    } catch (err) { toast.error(err.message); }
  };
  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
      <h3 className="font-semibold">New listing</h3>
      <input className={input} placeholder='Title, e.g. "Buying clean PET plastic"' onChange={set('title')} required />
      <div className="grid grid-cols-2 gap-3">
        <select className={input} onChange={set('material')} value={f.material}>
          {MATERIALS.map((m) => <option key={m}>{m}</option>)}
        </select>
        <div className="flex gap-2">
          <input className={input} type="number" min="0" step="0.5" placeholder="Price" onChange={set('price')} />
          <input className={`${input} w-20`} value={f.unit} onChange={set('unit')} />
        </div>
      </div>
      <input className={input} placeholder="Areas, comma separated (blank = everywhere), e.g. Nairobi, Kiambu" onChange={set('areas')} />
      <textarea className={input} rows={3} placeholder="Details: quality, minimum quantity, pickup or drop-off" onChange={set('description')} />
      <div className="grid grid-cols-2 gap-3">
        <input className={input} placeholder="Call number" onChange={set('contact_phone')} required />
        <input className={input} placeholder="WhatsApp number (optional)" onChange={set('whatsapp_phone')} />
      </div>
      <input className={input} placeholder="Logo link (optional)" onChange={set('logo_url')} />
      <select className={input} value={f.plan} onChange={set('plan')}>
        <option value="standard">Standard: KSh {PLANS.standard.toLocaleString()} / 30 days</option>
        <option value="featured">Featured (shown first, “Sponsored”): KSh {PLANS.featured.toLocaleString()} / 30 days</option>
      </select>
      <button className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700">Create listing</button>
    </form>
  );
}

export default function BuyerPortal() {
  const [buyer, setBuyer] = useState(null);
  const [listings, setListings] = useState([]);
  const [checking, setChecking] = useState(true);
  const [phone, setPhone] = useState('');

  const load = useCallback(async () => {
    try { setListings(await api('/api/market/my_listings')); } catch (e) { /* not logged in */ }
  }, []);

  useEffect(() => {
    api('/api/market/buyers/me').then((b) => { setBuyer(b); setPhone(b.phone_number); load(); })
      .catch(() => {}).finally(() => setChecking(false));
  }, [load]);

  const act = async (url, msg, body) => {
    try { const r = await api(url, 'POST', body); toast.success(msg || r?.message || 'Done'); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (checking) return null;
  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4">
      <Toaster />
      {!buyer ? (
        <AuthForm onDone={(b) => { setBuyer(b); setPhone(b.phone_number); load(); }} />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">{buyer.company_name}</h1>
              <span className={`rounded-full px-2 py-0.5 text-xs ${buyer.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                {buyer.status === 'verified' ? 'Verified' : 'Waiting for verification, we will call you'}
              </span>
            </div>
            <button className="text-sm text-slate-500" onClick={async () => { await api('/api/market/buyers/logout', 'DELETE'); setBuyer(null); setListings([]); }}>Log out</button>
          </div>

          <ListingForm onCreated={load} />

          <div className="space-y-3">
            {listings.map((l) => (
              <div key={l.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{l.title}</p>
                    <p className="text-sm text-slate-500">{l.material}{l.price ? ` · KSh ${l.price}/${l.unit}` : ''}{l.areas ? ` · ${l.areas}` : ' · all areas'}</p>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs ${STATUS_STYLE[l.status]}`}>{l.status.replace('_', ' ')}</span>
                </div>
                {l.status === 'rejected' && <p className="mt-2 text-sm text-red-600">Reason: {l.rejection_reason}</p>}
                {l.status === 'approved' && (
                  <p className="mt-2 text-sm text-slate-600">
                    Live until {l.ends_on} · {l.views_count} views · {l.contacts_count} calls/WhatsApp taps
                  </p>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {l.status === 'awaiting_payment' && (
                    <>
                      <input className={`${input} max-w-[160px]`} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="M-Pesa number" />
                      <button className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white"
                        onClick={() => act(`/api/market/my_listings/${l.id}/pay`, null, { phone_number: phone })}>
                        Pay KSh {Number(l.amount_due).toLocaleString()}
                      </button>
                    </>
                  )}
                  {l.status === 'approved' && <button className="text-sm text-slate-500 underline" onClick={() => act(`/api/market/my_listings/${l.id}/pause`, 'Paused')}>Pause</button>}
                  {l.status === 'paused' && <button className="text-sm text-slate-500 underline" onClick={() => act(`/api/market/my_listings/${l.id}/resume`, 'Resumed')}>Resume</button>}
                </div>
              </div>
            ))}
            {listings.length === 0 && <p className="text-center text-sm text-slate-400">No listings yet.</p>}
          </div>
        </>
      )}
    </div>
  );
}

