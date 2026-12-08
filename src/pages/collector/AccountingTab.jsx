import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as api from "../../api/collectorApi";
import { card, muted, strong, input, btn, btnGhost, btnDanger, ksh, monthKey, Segmented, Spinner, Empty } from "./ui";

const th = "px-3 py-2 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400";
const td = "px-3 py-2 tabular-nums";

// head: [[label, alignRight?], ...]  rows: arrays of cells  foot: optional array
function Tbl({ head, rows, foot }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm text-gray-800 dark:text-gray-100">
        <thead className="border-b border-gray-200 dark:border-gray-700">
          <tr>
            {head.map(([label, right]) => (
              <th key={label} className={th + (right ? " text-right" : " text-left")}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (
                <td key={j} className={td + (head[j][1] ? " text-right" : " text-left")}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot className="border-t-2 border-gray-300 font-bold dark:border-gray-600">
            <tr>
              {foot.map((cell, j) => (
                <td key={j} className={td + (head[j][1] ? " text-right" : " text-left")}>{cell}</td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

const Group = ({ title }) => <p className="pt-3 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">{title}</p>;
const Row = ({ label, value, bold }) => (
  <div className={"flex justify-between gap-3 py-1.5 text-sm text-gray-800 dark:text-gray-100 " + (bold ? "border-t border-gray-300 font-bold dark:border-gray-600" : "")}>
    <span>{label}</span>
    <span className="tabular-nums">{ksh(value)}</span>
  </div>
);

const VIEWS = [
  { value: "income_statement", label: "Income statement" },
  { value: "balance_sheet", label: "Balance sheet" },
  { value: "trial_balance", label: "Trial balance" },
  { value: "ledger", label: "Ledger" },
  { value: "journal", label: "Journal" },
  { value: "entries", label: "Expenses" },
];

const CATEGORIES = [
  ["fuel", "Fuel"], ["wages", "Wages and casual labour"], ["bags", "Bags and supplies"],
  ["disposal", "Disposal / dumping fees"], ["repairs", "Vehicle repairs"], ["other", "Other"],
];

function Entries({ busy, act, onChanged }) {
  const today = new Date().toISOString().slice(0, 10);
  const [list, setList] = useState([]);
  const [f, setF] = useState({ kind: "expense", category: "fuel", amount: "", date: today, description: "" });

  const reload = useCallback(async () => {
    try { setList(await api.fetchEntries()); } catch (e) { toast.error(e.message); }
  }, []);
  useEffect(() => { reload(); }, [reload]);

  const save = async () => {
    const { ok } = await act(() => api.addEntry(f), "Saved");
    if (ok) { setF({ ...f, amount: "", description: "" }); reload(); onChanged(); }
  };
  const remove = async (id) => {
    const { ok } = await act(() => api.deleteEntry(id), "Deleted");
    if (ok) { reload(); onChanged(); }
  };

  return (
    <div className="space-y-4">
      <div className={card + " space-y-3"}>
        <p className={strong}>Record an expense or owner transaction</p>
        <select className={input} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
          <option value="expense">Business expense (paid from cash / your M-Pesa)</option>
          <option value="drawing">Owner drawing (money taken for personal use)</option>
          <option value="capital">Capital introduced (own money put into the business)</option>
        </select>
        {f.kind === "expense" && (
          <select className={input} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        )}
        <input className={input} type="number" min="1" placeholder="Amount (KSh)" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />
        <input className={input} type="date" max={today} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        <input className={input} placeholder="Description (e.g. diesel, driver wages week 2)" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <button onClick={save} disabled={busy || !f.amount || !f.date} className={btn}>Save</button>
        <p className={muted}>
          Withdrawing from your wallet to your own M-Pesa is not a drawing and is recorded automatically. Record a drawing only
          when you take money out for personal use. Record any cash you already had when you started as capital introduced.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {list.length === 0 && <Empty title="Nothing recorded yet" text="Add fuel, wages and other costs so your profit is correct." />}
        {list.map((e) => (
          <div key={e.id} className={card + " flex items-center justify-between gap-2"}>
            <div className="min-w-0">
              <p className={strong}>{ksh(e.amount)} · {e.kind === "expense" ? (CATEGORIES.find(([v]) => v === e.category)?.[1] || "Expense") : e.kind === "drawing" ? "Owner drawing" : "Capital introduced"}</p>
              <p className={muted}>{e.date}{e.description ? ` · ${e.description}` : ""}</p>
            </div>
            <button onClick={() => remove(e.id)} disabled={busy} className={btnDanger + " !flex-none px-3"}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AccountingTab({ busy, act }) {
  const thisYear = new Date().getFullYear();
  const [period, setPeriod] = useState("month");
  const [month, setMonth] = useState(monthKey());
  const [year, setYear] = useState(thisYear);
  const [basis, setBasis] = useState("cash");
  const [view, setView] = useState("income_statement");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.fetchAccounting({ period, month, year, basis })
      .then((d) => { if (!cancelled) { setData(d); setError(""); } })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [period, month, year, basis, tick]);

  const opts = { period, month, year, basis };
  const exportable = view !== "entries";

  return (
    <div className="space-y-4">
      <div className={card + " space-y-3"}>
        <p className={strong}>Books for your accountant</p>
        <Segmented value={period} onChange={setPeriod} options={[{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }]} />
        {period === "month" ? (
          <input className={input + " md:max-w-xs"} type="month" max={monthKey()} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
        ) : (
          <select className={input + " md:max-w-xs"} value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {Array.from({ length: 5 }, (_, i) => thisYear - i).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        )}
        <Segmented value={basis} onChange={setBasis} options={[{ value: "cash", label: "Cash basis" }, { value: "accrual", label: "Accrual basis" }]} />
        <p className={muted}>
          Cash basis counts money when it is received. Accrual basis counts revenue when you invoice, and needs invoices to be generated.
        </p>
        <div className="grid gap-2 md:grid-cols-2">
          <a href={api.accountingExportUrl({ ...opts, kind: "pack" })} download className={btn + " block text-center"}>
            Download full pack (CSV)
          </a>
          {exportable && (
            <a href={api.accountingExportUrl({ ...opts, kind: view })} download className={btnGhost + " !flex-none py-3"}>
              Download this view (CSV)
            </a>
          )}
        </div>
      </div>

      <Segmented value={view} onChange={setView} options={VIEWS} />

      {view === "entries" && <Entries busy={busy} act={act} onChanged={() => setTick((t) => t + 1)} />}

      {view !== "entries" && loading && <Spinner />}
      {view !== "entries" && error && !loading && <div className={card}><p className={muted}>Could not load: {error}</p></div>}

      {view !== "entries" && data && !loading && (
        <>
          {data.warnings.map((w) => (
            <div key={w} className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-500/40 dark:bg-amber-900/20 dark:text-amber-200">{w}</div>
          ))}

          {view === "income_statement" && (
            <div className={card}>
              <p className="text-lg font-bold text-gray-900 dark:text-white">Income statement</p>
              <p className={muted}>{data.company} · {data.from} to {data.to} · {data.basis === "accrual" ? "accrual" : "cash"} basis</p>
              <Group title="Revenue" />
              {data.incomeStatement.revenue.map((r) => <Row key={r.code} label={r.name} value={r.amount} />)}
              <Row label="Total revenue" value={data.incomeStatement.totalRevenue} bold />
              <Group title="Expenses" />
              {data.incomeStatement.expenses.map((r) => <Row key={r.code} label={r.name} value={r.amount} />)}
              <Row label="Total expenses" value={data.incomeStatement.totalExpenses} bold />
              <Row label="Net profit" value={data.incomeStatement.netProfit} bold />
            </div>
          )}

          {view === "balance_sheet" && (
            <div className={card}>
              <p className="text-lg font-bold text-gray-900 dark:text-white">Balance sheet</p>
              <p className={muted}>As at {data.balanceSheet.asOf}</p>
              <Group title="Assets" />
              {data.balanceSheet.assets.map((r) => <Row key={r.name} label={r.name} value={r.amount} />)}
              <Row label="Total assets" value={data.balanceSheet.totalAssets} bold />
              {data.balanceSheet.liabilities.length > 0 && <Group title="Liabilities" />}
              {data.balanceSheet.liabilities.map((r) => <Row key={r.name} label={r.name} value={r.amount} />)}
              <Group title="Equity" />
              {data.balanceSheet.equity.map((r) => <Row key={r.name} label={r.name} value={r.amount} />)}
              <Row label="Total liabilities and equity" value={data.balanceSheet.totalLiabilities + data.balanceSheet.totalEquity} bold />
              <p className={"mt-2 " + muted}>{data.balanceSheet.balanced ? "Balanced." : "Does not balance. Check your entries."}</p>
            </div>
          )}

          {view === "trial_balance" && (
            <div className={card + " space-y-2"}>
              <p className="text-lg font-bold text-gray-900 dark:text-white">Trial balance as at {data.trialBalance.asOf}</p>
              <p className={muted}>Balances since you started using the system, including profit and loss accounts.</p>
              <Tbl
                head={[["Code"], ["Account"], ["Debit", true], ["Credit", true]]}
                rows={data.trialBalance.rows.map((r) => [r.code, r.name, r.debit ? ksh(r.debit) : "", r.credit ? ksh(r.credit) : ""])}
                foot={["", "Total", ksh(data.trialBalance.totalDebit), ksh(data.trialBalance.totalCredit)]}
              />
              <p className={muted}>{data.trialBalance.balanced ? "Debits equal credits." : "Debits and credits differ. Check your entries."}</p>
            </div>
          )}

          {view === "ledger" && (
            <div className="space-y-3">
              {data.ledger.length === 0 && <Empty title="No activity" text="Nothing was recorded in this period." />}
              {data.ledger.map((a) => (
                <div key={a.code} className={card + " space-y-2"}>
                  <p className={strong}>{a.code} · {a.name}</p>
                  <Tbl
                    head={[["Date"], ["Ref"], ["Description"], ["Debit", true], ["Credit", true], ["Balance", true]]}
                    rows={[
                      ["", "", "Opening balance", "", "", ksh(a.opening)],
                      ...a.lines.map((l) => [l.date, l.ref, l.memo, l.debit ? ksh(l.debit) : "", l.credit ? ksh(l.credit) : "", ksh(l.balance)]),
                    ]}
                    foot={["", "", "Closing balance", "", "", ksh(a.closing)]}
                  />
                </div>
              ))}
            </div>
          )}

          {view === "journal" && (
            <div className={card + " space-y-2"}>
              <p className="text-lg font-bold text-gray-900 dark:text-white">General journal</p>
              {data.journal.length === 0 && <p className={muted}>No entries in this period.</p>}
              {data.journal.length > 0 && (
                <Tbl
                  head={[["Date"], ["Ref"], ["Description"], ["Account"], ["Debit", true], ["Credit", true]]}
                  rows={data.journal.flatMap((e) =>
                    e.lines.map((l, i) => [
                      i === 0 ? e.date : "", i === 0 ? e.ref : "", i === 0 ? e.memo : "",
                      `${l.account} ${l.name}`, l.debit ? ksh(l.debit) : "", l.credit ? ksh(l.credit) : "",
                    ])
                  )}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}


