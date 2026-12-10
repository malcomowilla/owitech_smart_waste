// src/components/market/BuyerPortal.jsx
// Public page for buyers (recyclers, compost makers, NGOs, equipment sellers).
// Route it at e.g. /market/buyers  (add a plain <Route path="/market/buyers" element={<BuyerPortal />} />)
import React, { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const MATERIALS = [
  ['plastic', 'Plastic (bottles, containers)'],
  ['paper', 'Paper and cardboard'],
  ['metal', 'Scrap metal and cans'],
  ['glass', 'Glass'],
  ['organic', 'Food and organic waste'],
  ['equipment', 'Equipment (bags, gloves, carts)'],
  ['transport', 'Transport and truck hire'],
  ['other', 'Other'],
];
const TYPES = [
  ['recycler', 'Recycler (plastic, paper, metal, glass)'],
  ['organic', 'Compost, biogas or animal feed'],
  ['equipment', 'Sells equipment to collectors'],
  ['transport', 'Transport or truck hire'],
  ['ngo', 'NGO or community group'],
  ['other', 'Other'],
];
const PLANS = { standard: 2000, featured: 5000 };
const STATUS_STYLE = {
  awaiting_payment: 'bg-amber-100 text-amber-800',
  pending_review: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  paused: 'bg-slate-200 text-slate-700',
  expired: 'bg-slate-200 text-slate-700',
};
const STATUS_LABEL = {
  awaiting_payment: 'Waiting for payment',
  pending_review: 'Under review',
  approved: 'Live',
  rejected: 'Not approved',
  paused: 'Paused',
  expired: 'Ended',
};
const STATUS_HELP = {
  awaiting_payment: 'Pay with M-Pesa to send this listing for review.',
  pending_review: 'Payment received. We are checking your listing and may call you before it goes live.',
  paused: 'Collectors cannot see this listing right now. Resume it when you are ready.',
  expired: 'This listing has ended. Create a new one to keep reaching collectors.',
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

const input =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-400 ' +
  'focus:border-green-600 focus:outline-none focus:ring-4 focus:ring-green-600/20';
const primaryBtn =
  'w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-base font-semibold text-white transition ' +
  'hover:bg-green-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-600/30 disabled:cursor-not-allowed disabled:opacity-60';

// A visible label above every field, a small hint under it, and a marker for required vs optional.
function Field({ label, hint, required, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline gap-1.5 text-sm font-semibold text-slate-800">
        {label}
        {required ? (
          <span className="text-red-600" aria-hidden="true">*</span>
        ) : (
          <span className="text-xs font-normal text-slate-500">optional</span>
        )}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-slate-600">{hint}</span>}
    </label>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <fieldset className="space-y-4 border-t border-slate-200 pt-5 first:border-t-0 first:pt-0">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden="true">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
      </div>
      {children}
    </fieldset>
  );
}

function HowItWorks() {
  const steps = [
    ['Create a buyer account', 'Tell us who you are and how collectors can reach you.'],
    ['Post what you want to buy or sell', 'Add the material, your price and the areas you cover.'],
    ['Pay and get approved', 'We check every listing so collectors can trust it. Then it goes live.'],
    ['Collectors contact you', 'They call or WhatsApp you directly from the TakaCollect app.'],
  ];
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold leading-tight text-slate-900">Reach garbage collectors who have waste to sell</h1>
        <p className="mt-2 text-base text-slate-600">
          Garbage collectors across Kenya use TakaCollect every day. Post your offer once and they see it inside the app.
        </p>
      </div>
      <ol className="space-y-3">
        {steps.map(([title, text], i) => (
          <li key={title} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white">{i + 1}</span>
            <div>
              <p className="text-sm font-semibold text-slate-900">{title}</p>
              <p className="text-sm text-slate-600">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function AuthForm({ onDone }) {
  const [mode, setMode] = useState('signup');
  const [f, setF] = useState({ buyer_type: 'recycler' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const buyer = await api(`/api/market/buyers/${mode === 'signup' ? 'signup' : 'login'}`, 'POST', f);
      onDone(buyer);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 md:items-start">
      <HowItWorks />
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{mode === 'signup' ? 'Create your buyer account' : 'Log in to your buyer account'}</h2>
          <p className="text-sm text-slate-600">
            {mode === 'signup' ? 'It takes about a minute. You pay only when you post a listing.' : 'Use the email and password you signed up with.'}
          </p>
        </div>

        {mode === 'signup' && (
          <>
            <Field label="Company or organisation name" required>
              <input className={input} placeholder="e.g. GreenCycle Ltd" value={f.company_name || ''} onChange={set('company_name')} required />
            </Field>
            <Field label="What best describes you?" required>
              <select className={input} value={f.buyer_type} onChange={set('buyer_type')}>
                {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Contact person" hint="The name we ask for when we call to verify you.">
              <input className={input} placeholder="e.g. Jane Wanjiru" value={f.contact_name || ''} onChange={set('contact_name')} />
            </Field>
            <Field label="Phone number" required hint="We call this number to verify your business.">
              <input className={input} type="tel" inputMode="tel" placeholder="07xx xxx xxx" value={f.phone_number || ''} onChange={set('phone_number')} required />
            </Field>
          </>
        )}

        <Field label="Email" required>
          <input className={input} type="email" autoComplete="email" placeholder="you@company.co.ke" value={f.email || ''} onChange={set('email')} required />
        </Field>
        <Field label="Password" required hint={mode === 'signup' ? 'At least 8 characters.' : undefined}>
          <input
            className={input}
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            value={f.password || ''}
            onChange={set('password')}
            required
          />
        </Field>

        <button className={primaryBtn} disabled={busy}>
          {busy ? 'Please wait…' : mode === 'signup' ? 'Create buyer account' : 'Log in'}
        </button>
        <button
          type="button"
          className="w-full cursor-pointer text-sm font-semibold text-green-700 hover:underline"
          onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}
        >
          {mode === 'signup' ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </form>
    </div>
  );
}

// Shows buyers exactly how collectors will see the listing, updating as they type.
function Preview({ f }) {
  const material = MATERIALS.find(([v]) => v === f.material)?.[1] || f.material;
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
      <p className="mb-2 text-xs font-semibold text-slate-600">How collectors will see your listing</p>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        {f.plan === 'featured' && (
          <span className="mb-2 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">Sponsored</span>
        )}
        <div className="flex items-start gap-3">
          {f.logo_url && <img src={f.logo_url} alt="" className="h-10 w-10 rounded-lg object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{f.title || 'Your title will show here'}</p>
            <p className="text-sm text-slate-600">
              {material}
              {f.price ? ` · KSh ${f.price}/${f.unit || 'kg'}` : ''}
            </p>
            <p className="text-xs text-slate-500">{f.areas?.trim() ? f.areas : 'All areas'}</p>
          </div>
        </div>
        {f.description && <p className="mt-2 text-sm text-slate-700">{f.description}</p>}
        <div className="mt-3 flex gap-2">
          <span className="flex-1 rounded-lg border border-slate-300 py-2 text-center text-sm font-semibold text-slate-800">Call</span>
          <span className="flex-1 rounded-lg bg-green-600 py-2 text-center text-sm font-semibold text-white">WhatsApp</span>
        </div>
      </div>
    </div>
  );
}

const EMPTY_LISTING = { material: 'plastic', unit: 'kg', plan: 'standard' };

function ListingForm({ onCreated }) {
  const [f, setF] = useState(EMPTY_LISTING);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/api/market/my_listings', 'POST', f);
      toast.success('Listing created. Pay below to send it for review.');
      setF(EMPTY_LISTING);
      onCreated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const planCard = (key, title, price, text) => (
    <label
      key={key}
      className={
        'flex cursor-pointer gap-3 rounded-xl border-2 p-3.5 transition ' +
        (f.plan === key ? 'border-green-600 bg-green-50' : 'border-slate-200 bg-white hover:border-slate-300')
      }
    >
      <input type="radio" name="plan" value={key} checked={f.plan === key} onChange={set('plan')} className="mt-1 h-4 w-4 accent-green-600" />
      <span>
        <span className="block text-sm font-bold text-slate-900">{title} · KSh {price.toLocaleString()} for 30 days</span>
        <span className="block text-sm text-slate-600">{text}</span>
      </span>
    </label>
  );

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Create a listing</h2>
        <p className="text-sm text-slate-600">Fill in the details. The preview below updates as you type. Fields marked * are required.</p>
      </div>

      <Section title="1. What do you want to buy or sell?">
        <Field label="Title" required hint="Say what you want in one line.">
          <input className={input} placeholder="e.g. Buying clean PET plastic bottles" value={f.title || ''} onChange={set('title')} required />
        </Field>
        <Field label="Material" required>
          <select className={input} value={f.material} onChange={set('material')}>
            {MATERIALS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Field label="Price" hint="In Kenya shillings.">
              <input className={input} type="number" inputMode="decimal" min="0" step="0.5" placeholder="e.g. 20" value={f.price || ''} onChange={set('price')} />
            </Field>
          </div>
          <Field label="Per" hint="kg, piece…">
            <input className={input} value={f.unit} onChange={set('unit')} />
          </Field>
        </div>
        <Field label="Details" hint="Quality needed, minimum quantity, and whether you collect or collectors deliver.">
          <textarea className={input} rows={3} placeholder="e.g. Clean and dry, minimum 50 kg. Drop-off at our yard in Ruiru." value={f.description || ''} onChange={set('description')} />
        </Field>
      </Section>

      <Section title="2. Where do you operate?">
        <Field label="Areas" hint="Separate areas with commas. Leave blank to show to collectors everywhere.">
          <input className={input} placeholder="e.g. Nairobi, Kiambu, Thika" value={f.areas || ''} onChange={set('areas')} />
        </Field>
      </Section>

      <Section title="3. How should collectors contact you?">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone number for calls" required>
            <input className={input} type="tel" inputMode="tel" placeholder="07xx xxx xxx" value={f.contact_phone || ''} onChange={set('contact_phone')} required />
          </Field>
          <Field label="WhatsApp number" hint="Leave blank if it is the same as the phone number.">
            <input className={input} type="tel" inputMode="tel" placeholder="07xx xxx xxx" value={f.whatsapp_phone || ''} onChange={set('whatsapp_phone')} />
          </Field>
        </div>
        <Field label="Logo link" hint="Paste a link to your logo image. You can skip this.">
          <input className={input} type="url" placeholder="https://…" value={f.logo_url || ''} onChange={set('logo_url')} />
        </Field>
      </Section>

      <Section title="4. Choose how your listing appears">
        <div className="space-y-2.5" role="radiogroup" aria-label="Listing plan">
          {planCard('standard', 'Standard', PLANS.standard, 'Shown in the Market list for collectors in your areas.')}
          {planCard('featured', 'Featured', PLANS.featured, 'Shown first, with a “Sponsored” label, and also on the collectors’ Overview page.')}
        </div>
      </Section>

      <Preview f={f} />

      <button className={primaryBtn} disabled={busy}>{busy ? 'Saving…' : 'Create listing'}</button>
      <p className="text-center text-xs text-slate-500">Nothing is charged yet. You pay in the next step, then we review your listing.</p>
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
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 font-sans">
      <Toaster />
      {!buyer ? (
        <AuthForm onDone={(b) => { setBuyer(b); setPhone(b.phone_number); load(); }} />
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-green-700">TakaCollect Market</p>
              <h1 className="text-2xl font-bold text-slate-900">{buyer.company_name}</h1>
            </div>
            <button
              className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              onClick={async () => { await api('/api/market/buyers/logout', 'DELETE'); setBuyer(null); setListings([]); }}
            >
              Log out
            </button>
          </div>

          {buyer.status === 'verified' ? (
            <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">
              <strong>Verified.</strong> Collectors see a verified badge on your listings.
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <strong>We will call you to verify your business.</strong> You can create listings now, but they go live after verification and payment.
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <ListingForm onCreated={load} />

            <section className="space-y-3">
              <h2 className="text-xl font-bold text-slate-900">Your listings</h2>
              {listings.map((l) => (
                <div key={l.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{l.title}</p>
                      <p className="text-sm text-slate-600">
                        <span className="capitalize">{l.material}</span>
                        {l.price ? ` · KSh ${l.price}/${l.unit}` : ''}
                        {l.areas ? ` · ${l.areas}` : ' · All areas'}
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[l.status]}`}>
                      {STATUS_LABEL[l.status] || l.status.replace('_', ' ')}
                    </span>
                  </div>

                  {STATUS_HELP[l.status] && <p className="mt-2 text-sm text-slate-600">{STATUS_HELP[l.status]}</p>}
                  {l.status === 'rejected' && (
                    <p className="mt-2 text-sm text-red-700">
                      <strong>Why it was not approved:</strong> {l.rejection_reason}. Create a new listing with the fix.
                    </p>
                  )}
                  {l.status === 'approved' && (
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-lg bg-slate-50 py-2">
                        <p className="text-lg font-bold text-slate-900">{l.views_count}</p>
                        <p className="text-xs text-slate-600">Views</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 py-2">
                        <p className="text-lg font-bold text-slate-900">{l.contacts_count}</p>
                        <p className="text-xs text-slate-600">Calls and WhatsApp taps</p>
                      </div>
                      <div className="rounded-lg bg-slate-50 py-2">
                        <p className="text-sm font-bold text-slate-900">{l.ends_on}</p>
                        <p className="text-xs text-slate-600">Live until</p>
                      </div>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-end gap-2">
                    {l.status === 'awaiting_payment' && (
                      <>
                        <label className="block">
                          <span className="mb-1 block text-xs font-semibold text-slate-700">M-Pesa number to pay with</span>
                          <input className={input + ' max-w-[190px] !py-2 !text-sm'} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="07xx xxx xxx" />
                        </label>
                        <button
                          className="cursor-pointer rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                          onClick={() => act(`/api/market/my_listings/${l.id}/pay`, null, { phone_number: phone })}
                        >
                          Pay KSh {Number(l.amount_due).toLocaleString()}
                        </button>
                      </>
                    )}
                    {l.status === 'approved' && (
                      <button className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100" onClick={() => act(`/api/market/my_listings/${l.id}/pause`, 'Paused')}>
                        Pause listing
                      </button>
                    )}
                    {l.status === 'paused' && (
                      <button className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100" onClick={() => act(`/api/market/my_listings/${l.id}/resume`, 'Resumed')}>
                        Resume listing
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {listings.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center">
                  <p className="font-semibold text-slate-800">You have no listings yet</p>
                  <p className="text-sm text-slate-600">Fill in the form to post your first listing. It shows to collectors once it is paid and approved.</p>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}