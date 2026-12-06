import { useEffect, useState } from "react";
import * as api from "../../api/collectorApi";
import { card, muted, strong, input, btn, btnGhost, ksh, monthKey, Segmented, Spinner } from "./ui";

const th = "px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500 dark:text-gray-400";
const td = "px-3 py-2 tabular-nums";

function Line({ label, value, bold, memo }) {
  return (
    <div
      className={
        "flex items-center justify-between gap-3 py-2 text-sm " +
        (bold ? "border-t border-gray-300 font-bold dark:border-gray-600 " : "") +
        (memo ? "text-gray-500 dark:text-gray-400" : "text-gray-800 dark:text-gray-100")
      }
    >
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

function Table({ head, rows, foot }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-sm text-gray-800 dark:text-gray-100">
        <thead className="border-b border-gray-200 dark:border-gray-700">
          <tr>
            {head.map((h, i) => (
              <th key={h} className={th + (i > 0 ? " text-right" : "")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (
                <td key={j} className={td + (j > 0 ? " text-right" : " text-left tabular-nums")}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot className="border-t-2 border-gray-300 font-bold dark:border-gray-600">
            <tr>
              {foot.map((cell, j) => (
                <td key={j} className={td + (j > 0 ? " text-right" : " text-left")}>
                  {cell}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

export default function ReportsTab() {
  const thisYear = new Date().getFullYear();
  const [period, setPeriod] = useState("month");
  const [month, setMonth] = useState(monthKey());
  const [year, setYear] = useState(thisYear);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .fetchReport({ period, month, year })
      .then((r) => {
        if (cancelled) return;
        setReport(r);
        setError("");
      })
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [period, month, year]);

  const opts = { period, month, year };
  const s = report?.summary;

  return (
    <div className="space-y-4">
      <div className={card + " space-y-3"}>
        <p className={strong}>Choose a report</p>
        <Segmented
          value={period}
          onChange={setPeriod}
          options={[
            { value: "month", label: "Monthly" },
            { value: "year", label: "Yearly" },
          ]}
        />
        {period === "month" ? (
          <input className={input + " md:max-w-xs"} type="month" max={monthKey()} value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
        ) : (
          <select className={input + " md:max-w-xs"} value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {Array.from({ length: 5 }, (_, i) => thisYear - i).map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        )}
        <div className="grid gap-2 md:grid-cols-2">
          <a href={api.reportCsvUrl({ ...opts, kind: "ledger" })} download className={btn + " block text-center"}>
            Download ledger (CSV)
          </a>
          <a
            href={api.reportCsvUrl({ ...opts, kind: "summary" })}
            download
            className={btnGhost + " !flex-none py-3"}
          >
            Download summary (CSV)
          </a>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          The ledger lists every payment and withdrawal with customer, building and M-Pesa code. The summary has the
          wallet reconciliation and totals per building. Both open in Excel and Google Sheets.
        </p>
      </div>

      {loading && <Spinner />}
      {error && !loading && <div className={card}><p className={muted}>Could not load the report: {error}</p></div>}

      {report && !loading && (
        <>
          <div className={card}>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-lg font-bold text-gray-900 dark:text-white">{report.title}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {report.from} to {report.to} · generated {report.generatedAt}
              </p>
            </div>
            <p className={muted}>{report.company}</p>

            <div className="mt-3 divide-y divide-gray-100 dark:divide-gray-700">
              <Line label="Opening wallet balance" value={ksh(s.opening)} />
              <Line label={`M-Pesa payments received (${s.payments} total payments incl. cash)`} value={ksh(s.mpesa)} />
              <Line label="Less platform fees" value={"− " + ksh(s.fees)} />
              <Line label="Net credited to wallet" value={ksh(s.net)} />
              <Line label="Less withdrawals paid" value={"− " + ksh(s.withdrawnPaid)} />
              <Line label="Less withdrawals pending" value={"− " + ksh(s.withdrawnPending)} />
              <Line label="Closing wallet balance" value={ksh(s.closing)} bold />
              <Line label="Memo: cash recorded (not in wallet)" value={ksh(s.cash)} memo />
              <Line label="Memo: total collected (M-Pesa + cash)" value={ksh(s.gross)} memo />
            </div>
          </div>

          <div className={card + " space-y-2"}>
            <p className={strong}>Revenue by building</p>
            {report.byBuilding.length === 0 ? (
              <p className={muted}>No payments in this period.</p>
            ) : (
              <Table
                head={["Building", "Customers", "Payments", "M-Pesa", "Cash", "Total"]}
                rows={report.byBuilding.map((b) => [b.building, b.customers, b.payments, ksh(b.mpesa), ksh(b.cash), ksh(b.gross)])}
                foot={["Total", "", s.payments, ksh(s.mpesa), ksh(s.cash), ksh(s.gross)]}
              />
            )}
          </div>

          {report.byMonth && (
            <div className={card + " space-y-2"}>
              <p className={strong}>Revenue by month</p>
              <Table
                head={["Month", "Payments", "M-Pesa", "Cash", "Fees", "Total"]}
                rows={report.byMonth.map((m) => [m.month, m.payments, ksh(m.mpesa), ksh(m.cash), ksh(m.fees), ksh(m.gross)])}
                foot={["Total", s.payments, ksh(s.mpesa), ksh(s.cash), ksh(s.fees), ksh(s.gross)]}
              />
            </div>
          )}

          <div className={card + " space-y-2"}>
            <p className={strong}>Withdrawals in this period</p>
            {report.withdrawals.length === 0 ? (
              <p className={muted}>No withdrawals in this period.</p>
            ) : (
              <Table
                head={["Date", "To", "Status", "Amount"]}
                rows={report.withdrawals.map((w) => [`${w.date} ${w.clock}`, w.phone || "", w.status, ksh(w.net)])}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}