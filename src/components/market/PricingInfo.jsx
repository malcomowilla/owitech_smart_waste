// src/components/market/PricingInfo.jsx
// One honest pricing + free-trial explanation, used on the landing page AND inside the buyer portal.
// Numbers come from /api/market/pricing (MarketListing::PRICING on the server), so the page can never
// show a price different from what is charged. Change a price in ONE place (the model) and every page follows.
//
// <PricingInfo />        dark-mode aware (landing page)
// <PricingInfo light />  always light (buyer portal, which is a light page)
import React, { useState, useEffect } from 'react';

export function usePricing() {
  const [pricing, setPricing] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch('/api/market/pricing')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setPricing)
      .catch(() => setFailed(true));
  }, []);
  return { pricing, failed };
}

export const kes = (n) => `KSh ${Number(n).toLocaleString()}`;

export default function PricingInfo({ light = false }) {
  const { pricing: p, failed } = usePricing();
  // d('light classes', 'dark classes') -> adds the dark classes only when the page supports dark mode
  const d = (base, dark) => (light ? base : `${base} ${dark}`);

  if (failed) return <p className={d('text-sm text-slate-600', 'dark:text-white/60')}>Prices could not load. Please refresh the page.</p>;
  if (!p) return null;

  const breakEven = Math.ceil(p.monthly_price / p.daily_rate);
  const card = d('rounded-2xl border border-slate-200 bg-white p-4', 'dark:border-white/10 dark:bg-gray-900');
  const big = d('mt-1 text-2xl font-bold text-slate-900', 'dark:text-white');
  const small = d('text-sm font-medium text-slate-500', 'dark:text-white/50');
  const label = d('text-xs font-semibold uppercase tracking-wide text-slate-500', 'dark:text-white/50');
  const body = d('mt-1 text-sm text-slate-600', 'dark:text-white/60');

  return (
    <section className="space-y-4" aria-labelledby="pricing-title">
      <div>
        <h2 id="pricing-title" className={d('text-xl font-bold text-slate-900', 'dark:text-white')}>Simple prices, no hidden fees</h2>
        <p className={d('text-sm text-slate-600', 'dark:text-white/60')}>What you see here is exactly what you pay.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className={card}>
          <p className={label}>Pay per day</p>
          <p className={big}>{kes(p.daily_rate)}<span className={small}> / day</span></p>
          <p className={body}>Choose 1 to {p.max_daily_days} days. Good for a quick offer.</p>
        </div>
        <div className={d('rounded-2xl border-2 border-green-600 bg-green-50 p-4', 'dark:bg-green-900/20')}>
          <p className={d('text-xs font-semibold uppercase tracking-wide text-green-800', 'dark:text-green-300')}>Monthly</p>
          <p className={big}>{kes(p.monthly_price)}<span className={small}> / {p.monthly_days} days</span></p>
          <p className={d('mt-1 text-sm text-slate-700', 'dark:text-white/70')}>Staying {breakEven} days or more? Monthly costs the same or less than paying per day.</p>
        </div>
        <div className={card}>
          <p className={label}>Try it first</p>
          <p className={big}>{p.trial_hours} hours<span className={small}> free</span></p>
          <p className={body}>See how collectors respond before you pay anything.</p>
        </div>
      </div>

      <div className={card}>
        <h3 className={d('text-base font-bold text-slate-900', 'dark:text-white')}>How the free {p.trial_hours} hours work</h3>
        <ul className={d('mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700', 'dark:text-white/70')}>
          <li>The {p.trial_hours} hours start when <strong>we approve your listing</strong>, not when you create it, so waiting for us never uses up your free time.</li>
          <li>Your listing is visible to collectors for {p.trial_hours} hours. After that it is hidden until you pay.</li>
          <li>You can pay at any time, even while the free hours are still running. Any free time left is added on top of what you pay for.</li>
          <li>You do not have to use the free hours. You can pay first and go live as soon as we approve you.</li>
          <li>Each business gets the free {p.trial_hours} hours once.</li>
          <li>You are never charged automatically. Every payment is an M-Pesa prompt on your phone that you approve with your PIN.</li>
          <li>We check every business before collectors see its listings. This protects collectors and keeps your listing trusted.</li>
        </ul>
      </div>
    </section>
  );
}