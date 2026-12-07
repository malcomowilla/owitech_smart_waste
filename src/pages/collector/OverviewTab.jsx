import { useEffect, useState } from "react";
import * as api from "../../api/collectorApi";
import { card, muted, strong, btn, btnGhost, ksh, BarChart, HBarChart, Spinner, input } from "./ui";

function PeriodCard({ label, t, prev, vs }) {
  // change vs the previous period (only when a previous period is given)
  const change = prev ? (prev.total ? Math.round(((t.total - prev.total) / prev.total) * 100) : null) : undefined;
  return (
    <div className={card}>
      <p className={muted}>{label}</p>
      <p className="text-2xl font-bold tabular-nums text-gray-900 dark:text-white">{ksh(t.total)}</p>
      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
        M-Pesa {ksh(t.mpesa)} · Cash {ksh(t.cash)}
      </p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{t.count} payment(s)</p>
      {change !== undefined && (
        <p className="mt-1 text-xs font-semibold text-gray-700 dark:text-gray-300">
          {change === null
            ? t.total > 0
              ? `New vs ${vs}`
              : `Nothing yet vs ${vs}`
            : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change)}% vs ${vs}`}
        </p>
      )}
    </div>
  );
}

export default function OverviewTab({ data, refreshKey, onGo }) {
  const [year, setYear] = useState(new Date().getFullYear());
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .fetchStats(year)
      .then((s) => {
        if (cancelled) return;
        setStats(s);
        setError("");
      })
      .catch((e) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [year, refreshKey]);

  const { balance, stats: wallet, config, customers } = data;
  const counts = {
    paid: customers.filter((c) => c.payStatus === "paid").length,
    partial: customers.filter((c) => c.payStatus === "partial").length,
    unpaid: customers.filter((c) => c.payStatus === "unpaid").length,
  };
  const paidRate = customers.length ? Math.round((counts.paid / customers.length) * 100) : 0;
  const nowMonth = new Date().getMonth() + 1;
  const nowYear = new Date().getFullYear();

  return (
    <div className="space-y-3">
      <div className={card}>
        <p className={muted}>Wallet balance (available to withdraw)</p>
        <p className="text-4xl font-bold tabular-nums text-green-600 dark:text-green-400">{ksh(balance)}</p>
        {wallet.pending > 0 && <p className={"mt-1 " + muted}>{ksh(wallet.pending)} withdrawal pending</p>}
        <button onClick={() => onGo("wallet")} className={"mt-3 md:w-60 " + btn}>
          Go to wallet
        </button>
      </div>

      {!stats && !error && <Spinner />}
      {error && !stats && <div className={card}><p className={muted}>Could not load statistics: {error}</p></div>}

      {stats && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <PeriodCard label="Today" t={stats.periods.today} prev={stats.periods.yesterday} vs="yesterday" />
            <PeriodCard label="Yesterday" t={stats.periods.yesterday} />
            <PeriodCard label="This month" t={stats.periods.thisMonth} prev={stats.periods.lastMonth} vs="last month" />
            <PeriodCard label="This year" t={stats.periods.thisYear} />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className={card}>
              <p className={strong}>Last 30 days</p>
              <p className={"mb-3 " + muted}>Money collected per day (M-Pesa + cash)</p>
              <BarChart
                data={stats.daily.map((d, i) => ({ label: d.label.slice(0, 2), value: d.value, highlight: i === stats.daily.length - 1 }))}
                labelEvery={3}
              />
            </div>

            <div className={card}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <p className={strong}>Monthly revenue</p>
                  <p className={muted}>{ksh(stats.monthly.reduce((s, m) => s + m.value, 0))} in {stats.year}</p>
                </div>
                <select className={input + " !w-auto"} value={year} onChange={(e) => setYear(Number(e.target.value))}>
                  {stats.years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <BarChart
                showValues
                data={stats.monthly.map((m) => ({
                  label: m.label,
                  value: m.value,
                  highlight: stats.year === nowYear && m.month === nowMonth,
                }))}
              />
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className={card}>
              <p className={strong}>Revenue by building</p>
              <p className={"mb-3 " + muted}>This month</p>
              {stats.buildings.length === 0 ? (
                <p className={muted}>No payments this month yet.</p>
              ) : (
                <HBarChart rows={stats.buildings.map((b) => ({ label: b.name, value: b.value }))} />
              )}
            </div>

            <div className={card + " space-y-3"}>
              <div>
                <p className={strong}>Who has paid this month</p>
                <p className={muted}>
                  {counts.paid} paid · {counts.partial} partial · {counts.unpaid} not paid
                </p>
              </div>
              <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                <div className="h-2 rounded-full bg-green-500" style={{ width: `${paidRate}%` }} />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {paidRate}% of {customers.length} customer(s) have paid their monthly fee.                
              </p>
              <button onClick={() => onGo("customers")} className={btnGhost}>
                See who has not paid
              </button>
            </div>
          </div>
        </>
      )}

      <div className={card}>
        <p className={strong}>How customers pay</p>
        <p className={"mt-1 " + muted}>
          M-Pesa → Lipa na M-Pesa → Paybill <b>{config.paybill}</b> → Account number = the customer's code (e.g. TK1001).
          Payments show here automatically and the customer gets an SMS receipt.
        </p>
      </div>
    </div>
  );
}


