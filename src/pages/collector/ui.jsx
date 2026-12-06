import { useEffect } from "react";

// ---- formatting ----
export const ksh = (n) => "KSh " + Math.round(Number(n) || 0).toLocaleString();

export const shortKsh = (n) => {
  const v = Number(n) || 0;
  if (v >= 1e6) return (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (v >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  return String(Math.round(v));
};

export const monthKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

export const monthLabel = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
};

export const shiftMonth = (key, delta) => {
  const [y, m] = key.split("-").map(Number);
  return monthKey(new Date(y, m - 1 + delta, 1));
};

// ---- shared styles ----
export const card = "rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800";
export const muted = "text-sm text-gray-600 dark:text-gray-400";
export const strong = "font-medium text-gray-900 dark:text-white";
export const input =
  "w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white";
export const btn =
  "w-full rounded-xl bg-green-600 py-3 cursor-pointer font-semibold text-white transition-colors hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 dark:disabled:bg-gray-700";
export const btnOutline =
  "flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-green-600 py-2 text-sm cursor-pointer font-semibold text-green-700 transition-colors hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-green-400 dark:hover:bg-gray-700";
export const btnGhost =
  "flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-300 py-2 text-sm cursor-pointer font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700";
export const btnDanger =
  "flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-300 py-2 text-sm cursor-pointer font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-gray-700";
const badge = "shrink-0 rounded-full px-3 py-1 text-xs font-semibold ";
export const badgeGreen = badge + "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300";
export const badgeGray = badge + "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200";
export const badgeAmber = badge + "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
export const badgeRed = badge + "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";

// ---- small components ----
export function Spinner() {
  return (
    <div role="status" className="flex justify-center py-12">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-green-600/20 border-t-green-600" />
    </div>
  );
}

export function Stat({ label, value, hint }) {
  return (
    <div className={card}>
      <p className="text-2xl font-bold tabular-nums text-green-600 dark:text-green-400">{value}</p>
      <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
      {hint && <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">{hint}</p>}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={card + " w-full max-w-sm space-y-3"}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({ title, message, confirmLabel, busy, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className={muted}>{message}</p>
      <div className="flex gap-2">
        <button onClick={onCancel} disabled={busy} className={btnGhost}>
          Cancel
        </button>
        <button onClick={onConfirm} disabled={busy} className={btnDanger}>
          {busy ? "Please wait…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Empty({ title, text }) {
  return (
    <div className={card + " text-center md:col-span-2"}>
      <p className={strong}>{title}</p>
      <p className={"mt-1 " + muted}>{text}</p>
    </div>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-xl bg-gray-200 p-1 dark:bg-gray-700">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={
            "flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors " +
            (value === o.value
              ? "bg-white text-green-700 shadow dark:bg-gray-900 dark:text-green-400"
              : "text-gray-600 dark:text-gray-300")
          }
        >
          {o.label}
          {o.count !== undefined && <span className="ml-1 text-xs opacity-70">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

const STATUS = {
  paid: ["Paid", badgeGreen],
  partial: ["Partial", badgeAmber],
  unpaid: ["Not paid", badgeRed],
};

export function StatusBadge({ status }) {
  const [label, cls] = STATUS[status] || [status, badgeGray];
  return <span className={cls}>{label}</span>;
}

// Simple vertical bar chart (no chart library needed)
export function BarChart({ data, height = 150, showValues = false, labelEvery = 1 }) {
  const max = Math.max(...data.map((d) => d.value), 0);
  const scale = showValues ? 80 : 100; // leave room for the value above the bar
  return (
    <div role="img" aria-label="Bar chart">
      <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Highest: {ksh(max)}</p>
      <div className="flex items-end gap-0.5 border-b border-gray-200 sm:gap-1 dark:border-gray-700" style={{ height }}>
        {data.map((d, i) => (
          <div
            key={i}
            title={`${d.label}: ${ksh(d.value)}`}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
          >
            {showValues && d.value > 0 && (
              <span className="mb-0.5 text-[10px] tabular-nums text-gray-500 dark:text-gray-400">
                {shortKsh(d.value)}
              </span>
            )}
            <div
              className={"w-full rounded-t " + (d.highlight ? "bg-green-700 dark:bg-green-300" : "bg-green-500 dark:bg-green-500/80")}
              style={{ height: `${max ? (d.value / max) * scale : 0}%`, minHeight: d.value > 0 ? 3 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-0.5 sm:gap-1">
        {data.map((d, i) => (
          <span key={i} className="min-w-0 flex-1 truncate text-center text-[10px] text-gray-500 dark:text-gray-400">
            {i % labelEvery === 0 ? d.label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

// Horizontal bars, one per row (used for revenue per building)
export function HBarChart({ rows }) {
  const max = Math.max(...rows.map((r) => r.value), 0) || 1;
  return (
    <div className="space-y-3">
      {rows.map((r, i) => (
        <div key={i}>
          <div className="mb-1 flex items-center justify-between gap-2 text-sm">
            <span className="truncate text-gray-700 dark:text-gray-200">{r.label}</span>
            <span className="shrink-0 font-semibold tabular-nums text-gray-900 dark:text-white">{ksh(r.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
            <div className="h-2 rounded-full bg-green-500" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}