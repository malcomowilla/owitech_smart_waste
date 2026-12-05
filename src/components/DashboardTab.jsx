import { useState, useEffect, useCallback, useMemo } from "react";
import toast, { Toaster } from "react-hot-toast";
import { MdLogout, MdSearch, MdContentCopy, MdEdit, MdDelete, MdRefresh } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/collectorApi";

const ksh = (n) => "KSh " + Math.round(Number(n) || 0).toLocaleString();

// ---- Shared styles ----
const card = "rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800";
const muted = "text-sm text-gray-600 dark:text-gray-400";
const strong = "font-medium text-gray-900 dark:text-white";
const input =
  "w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white";
const btn =
  "w-full rounded-xl bg-green-600 py-3 cursor-pointer font-semibold text-white transition-colors hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 dark:disabled:bg-gray-700";
const btnOutline =
  "flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-green-600 py-2 text-sm cursor-pointer font-semibold text-green-700 transition-colors hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-green-400 dark:hover:bg-gray-700";
const btnGhost =
  "flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-gray-300 py-2 text-sm cursor-pointer font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700";
const btnDanger =
  "flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-300 py-2 text-sm cursor-pointer font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-gray-700";
const badgeGreen =
  "shrink-0 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800 dark:bg-green-900/40 dark:text-green-300";
const badgeGray =
  "shrink-0 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-200";

// ---- Data hook: loads from Rails, refreshes every 30s and when the tab becomes visible ----
function useDashboard() {
  const { logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const d = await api.fetchDashboard();
        setData(d);
        setError("");
        setUpdatedAt(new Date());
      } catch (e) {
        if (e.status === 401) {
          logout();
          return;
        }
        setError(e.message);
      } finally {
        setLoading(false);
      }
    },
    [logout]
  );

  useEffect(() => {
    load();
    const tick = setInterval(() => {
      if (!document.hidden) load(true);
    }, 30000);
    const onVisible = () => {
      if (!document.hidden) load(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(tick);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  return { data, error, loading, updatedAt, load };
}

// ---- Small pieces ----
function Stat({ label, value, hint }) {
  return (
    <div className={card}>
      <p className="text-2xl font-bold text-green-600 dark:text-green-400">{value}</p>
      <p className="text-sm text-gray-600 dark:text-gray-400">{label}</p>
      {hint && <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">{hint}</p>}
    </div>
  );
}

function Modal({ title, onClose, children }) {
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

function ConfirmModal({ title, message, confirmLabel, busy, onConfirm, onCancel }) {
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

function Empty({ title, text }) {
  return (
    <div className={card + " text-center"}>
      <p className={strong}>{title}</p>
      <p className={"mt-1 " + muted}>{text}</p>
    </div>
  );
}

// ---- Home ----
function Home({ data, onGo }) {
  const { config, stats, buildings, customers, balance } = data;
  const noPacks = customers.filter((c) => c.packs === 0).length;

  return (
    <div className="space-y-3">
      <div className={card}>
        <p className={muted}>Wallet balance (available to withdraw)</p>
        <p className="text-4xl font-bold text-green-600 dark:text-green-400">{ksh(balance)}</p>
        {stats.pending > 0 && <p className={"mt-1 " + muted}>{ksh(stats.pending)} withdrawal pending</p>}
        <button onClick={() => onGo("wallet")} className={"mt-3 " + btn}>
          Go to wallet
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Stat label="Paid via M-Pesa" value={ksh(stats.collected)} />
        <Stat label={`Platform fee (${Math.round(config.feeRate * 100)}%)`} value={ksh(stats.fees)} />
        <Stat label="Cash recorded" value={ksh(stats.cash)} hint="Not in wallet" />
        <Stat label="Customers" value={customers.length} hint={`${buildings.length} building(s)`} />
      </div>

      {customers.length > 0 && noPacks > 0 && (
        <div className={card}>
          <p className={strong}>{noPacks} customer(s) have not paid for a pack yet</p>
          <button onClick={() => onGo("customers")} className={"mt-2 " + btnGhost}>
            View customers
          </button>
        </div>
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

// ---- Buildings ----
function BuildingForm({ initial, busy, onSubmit, onCancel }) {
  const [f, setF] = useState({ name: initial?.name || "", area: initial?.area || "", units: initial?.units || "" });
  const submit = () => {
    if (!f.name.trim() || !f.area.trim()) return toast.error("Building name and area are required");
    onSubmit(f);
  };
  return (
    <div className={card + " space-y-3"}>
      <input className={input} placeholder="Building name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input className={input} placeholder="Area (e.g. Kilimani)" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} />
      <input className={input} type="number" min="1" placeholder="Number of units" value={f.units} onChange={(e) => setF({ ...f, units: e.target.value })} />
      <div className="flex gap-2">
        <button onClick={onCancel} disabled={busy} className={btnGhost}>
          Cancel
        </button>
        <button onClick={submit} disabled={busy} className={btn}>
          {busy ? "Saving…" : initial ? "Save changes" : "Save building"}
        </button>
      </div>
    </div>
  );
}

function Buildings({ buildings, customers, busy, act }) {
  const [editing, setEditing] = useState(null); // null | "new" | building
  const [removing, setRemoving] = useState(null);

  const save = async (f) => {
    const ok =
      editing === "new"
        ? await act(() => api.createBuilding(f), "Building added")
        : await act(() => api.updateBuilding(editing.id, f), "Building updated");
    if (ok) setEditing(null);
  };

  const remove = async () => {
    const ok = await act(() => api.deleteBuilding(removing.id), "Building deleted");
    if (ok) setRemoving(null);
  };

  return (
    <div className="space-y-4">
      {editing ? (
        <BuildingForm initial={editing === "new" ? null : editing} busy={busy} onSubmit={save} onCancel={() => setEditing(null)} />
      ) : (
        <button onClick={() => setEditing("new")} className={btn}>
          + Add building
        </button>
      )}

      {buildings.length === 0 && !editing && (
        <Empty title="No buildings yet" text="Add the first building you collect garbage from." />
      )}

      {buildings.map((b) => {
        const count = customers.filter((c) => c.buildingId === b.id).length;
        return (
          <div key={b.id} className={card + " space-y-3"}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className={strong}>{b.name}</p>
                <p className={muted}>
                  {b.area} · {b.units || "?"} units
                </p>
              </div>
              <span className={badgeGreen}>{count} customer(s)</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(b)} className={btnGhost}>
                <MdEdit aria-hidden="true" /> Edit
              </button>
              <button onClick={() => setRemoving(b)} className={btnDanger}>
                <MdDelete aria-hidden="true" /> Delete
              </button>
            </div>
          </div>
        );
      })}

      {removing && (
        <ConfirmModal
          title="Delete building?"
          message={`"${removing.name}" will be removed. A building that still has customers cannot be deleted.`}
          confirmLabel="Delete"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}

// ---- Customers ----
function CustomerForm({ buildings, initial, busy, onSubmit, onCancel }) {
  const [f, setF] = useState({
    name: initial?.name || "",
    phone: initial?.phone || "",
    buildingId: initial?.buildingId || buildings[0]?.id,
    unit: initial?.unit || "",
  });
  const submit = () => {
    if (!f.name.trim() || !f.unit.trim()) return toast.error("Customer name and unit are required");
    onSubmit({ ...f, buildingId: Number(f.buildingId) });
  };
  return (
    <div className={card + " space-y-3"}>
      <input className={input} placeholder="Customer name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input className={input} type="tel" placeholder="Phone (for SMS receipts)" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      <select className={input} value={f.buildingId} onChange={(e) => setF({ ...f, buildingId: e.target.value })}>
        {buildings.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
      <input className={input} placeholder="House / unit no." value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} />
      <div className="flex gap-2">
        <button onClick={onCancel} disabled={busy} className={btnGhost}>
          Cancel
        </button>
        <button onClick={submit} disabled={busy} className={btn}>
          {busy ? "Saving…" : initial ? "Save changes" : "Save customer"}
        </button>
      </div>
    </div>
  );
}

function Customers({ config, buildings, customers, busy, act }) {
  const [editing, setEditing] = useState(null); // null | "new" | customer
  const [removing, setRemoving] = useState(null);
  const [cashFor, setCashFor] = useState(null);
  const [cashAmount, setCashAmount] = useState("");
  const [search, setSearch] = useState("");
  const [buildingFilter, setBuildingFilter] = useState("all");

  const buildingName = (id) => buildings.find((b) => b.id === id)?.name;

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (buildingFilter !== "all" && c.buildingId !== Number(buildingFilter)) return false;
      if (!q) return true;
      return [c.name, c.unit, c.phone, c.accountCode].some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [customers, search, buildingFilter]);

  const save = async (f) => {
    const ok =
      editing === "new"
        ? await act(() => api.createCustomer(f), "Customer added")
        : await act(() => api.updateCustomer(editing.id, f), "Customer updated");
    if (ok) setEditing(null);
  };

  const remove = async () => {
    const ok = await act(() => api.deleteCustomer(removing.id), "Customer deleted");
    if (ok) setRemoving(null);
  };

  const openCash = (c) => {
    setCashFor(c);
    setCashAmount(String(config.packPrice));
  };

  const saveCash = async () => {
    const ok = await act(() => api.recordCashPayment(cashFor.id, cashAmount), "Cash payment recorded");
    if (ok) setCashFor(null);
  };

  const copyInstructions = async (c) => {
    const text = `Pay ${config.company} via M-Pesa: Paybill ${config.paybill}, Account number ${c.accountCode}.`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Payment instructions copied");
    } catch {
      toast.error("Could not copy");
    }
  };

  return (
    <div className="space-y-4">
      {editing ? (
        <CustomerForm
          buildings={buildings}
          initial={editing === "new" ? null : editing}
          busy={busy}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button onClick={() => setEditing("new")} disabled={!buildings.length} className={btn}>
          {buildings.length ? "+ Add customer" : "Add a building first"}
        </button>
      )}

      {customers.length > 0 && (
        <div className="space-y-2">
          <div className="relative">
            <MdSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-gray-400" aria-hidden="true" />
            <input
              className={input + " pl-10"}
              placeholder="Search name, unit, phone or code"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className={input} value={buildingFilter} onChange={(e) => setBuildingFilter(e.target.value)}>
            <option value="all">All buildings</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {customers.length === 0 && !editing && (
        <Empty title="No customers yet" text="Add a customer to give them a payment code." />
      )}
      {customers.length > 0 && visible.length === 0 && <Empty title="No match" text="Try a different search." />}

      {visible.map((c) => (
        <div key={c.id} className={card + " space-y-3"}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className={strong}>{c.name}</p>
              <p className={muted}>
                {buildingName(c.buildingId)} · Unit {c.unit}
              </p>
              {c.phone && <p className={muted}>{c.phone}</p>}
            </div>
            <span className={c.packs > 0 ? badgeGreen : badgeGray}>
              {c.packs > 0 ? `${c.packs} pack(s) paid` : "No packs yet"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-gray-50 px-3 py-2 dark:bg-gray-900">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Paybill {config.paybill} · Account number</p>
              <p className="text-lg font-bold tracking-wider text-gray-900 dark:text-white">{c.accountCode}</p>
            </div>
            <button
              onClick={() => copyInstructions(c)}
              aria-label="Copy payment instructions"
              className="rounded-lg p-2 text-xl text-gray-500 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <MdContentCopy />
            </button>
          </div>
          {c.credit > 0 && <p className={muted}>Credit towards next pack: {ksh(c.credit)}</p>}

          <div className="flex gap-2">
            <button onClick={() => openCash(c)} className={btnOutline}>
              Cash paid
            </button>
            <button onClick={() => setEditing(c)} className={btnGhost}>
              <MdEdit aria-hidden="true" /> Edit
            </button>
            <button onClick={() => setRemoving(c)} className={btnDanger} aria-label="Delete customer">
              <MdDelete aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}

      {cashFor && (
        <Modal title={`Cash from ${cashFor.name}`} onClose={() => setCashFor(null)}>
          <p className={muted}>
            Cash adds bags for the customer but does not go into your wallet (it never reached the paybill).
          </p>
          <input className={input} type="number" min="1" value={cashAmount} onChange={(e) => setCashAmount(e.target.value)} />
          <div className="flex gap-2">
            <button onClick={() => setCashFor(null)} disabled={busy} className={btnGhost}>
              Cancel
            </button>
            <button onClick={saveCash} disabled={busy} className={btn}>
              {busy ? "Saving…" : "Record cash"}
            </button>
          </div>
        </Modal>
      )}

      {removing && (
        <ConfirmModal
          title="Delete customer?"
          message={`"${removing.name}" will be removed. Past payments stay in your wallet history. If they pay with code ${removing.accountCode} later, the payment will need manual allocation.`}
          confirmLabel="Delete"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}

// ---- Wallet ----
const STATUS_LABEL = { pending: "Pending", completed: "Paid", failed: "Failed" };

function Wallet({ config, transactions, balance, busy, act }) {
  const [amount, setAmount] = useState("");
  const [password, setPassword] = useState("");
  const [confirming, setConfirming] = useState(false);

  const canWithdraw = balance >= config.minWithdrawal;
  const requested = amount ? Number(amount) : balance;

  const submit = async () => {
    const ok = await act(
      () => api.requestWithdrawal({ amount, password }),
      "Withdrawal requested"
    );
    if (ok) {
      setConfirming(false);
      setAmount("");
      setPassword("");
    }
  };

  const startConfirm = () => {
    if (!password) return toast.error("Enter your password to confirm");
    if (requested < config.minWithdrawal) return toast.error(`Minimum withdrawal is ${ksh(config.minWithdrawal)}`);
    if (requested > balance) return toast.error(`You only have ${ksh(balance)} available`);
    setConfirming(true);
  };

  return (
    <div className="space-y-4">
      <div className={card + " space-y-3"}>
        <div>
          <p className={muted}>Available to withdraw</p>
          <p className="text-4xl font-bold text-green-600 dark:text-green-400">{ksh(balance)}</p>
          <p className={"mt-1 " + muted}>
            You receive {Math.round((1 - config.feeRate) * 100)}% of every paybill payment. The platform keeps{" "}
            {Math.round(config.feeRate * 100)}%.
          </p>
        </div>

        <input
          className={input}
          type="number"
          min="1"
          placeholder={`Amount (leave empty for all ${ksh(balance)})`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          className={input}
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Sent to your M-Pesa number {config.payoutPhone}. Minimum {ksh(config.minWithdrawal)}.
        </p>
        <button onClick={startConfirm} disabled={!canWithdraw || busy} className={btn}>
          {canWithdraw ? "Withdraw to M-Pesa" : `Minimum ${ksh(config.minWithdrawal)} to withdraw`}
        </button>
      </div>

      <h3 className="px-1 font-semibold text-gray-900 dark:text-white">Transactions</h3>
      {transactions.length === 0 && (
        <Empty title="Nothing yet" text="Payments from the paybill will appear here automatically." />
      )}
      {transactions.map((t) => {
        const isPayment = t.type === "payment";
        const isCash = t.source === "cash";
        return (
          <div key={t.id} className={card}>
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className={strong + " truncate"}>{t.label}</p>
                <p className={muted}>
                  {t.time}
                  {isPayment && ` · paid ${ksh(t.gross)}`}
                  {isPayment && !isCash && `, fee ${ksh(t.fee)}`}
                  {isPayment && t.packs > 0 && ` · ${t.packs} pack(s)`}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {isPayment ? (isCash ? "Cash" : `M-Pesa ${t.reference || ""}`) : STATUS_LABEL[t.status] || t.status}
                </p>
              </div>
              <p
                className={
                  "shrink-0 font-bold " +
                  (isPayment && !isCash ? "text-green-600 dark:text-green-400" : "text-gray-700 dark:text-gray-300")
                }
              >
                {isCash ? ksh(t.gross) : (isPayment ? "+" : "−") + ksh(t.net)}
              </p>
            </div>
          </div>
        );
      })}

      {confirming && (
        <Modal title="Confirm withdrawal" onClose={() => setConfirming(false)}>
          <p className={muted}>
            Withdraw <b>{ksh(requested)}</b> to {config.payoutPhone}? The amount is held from your wallet right away.
          </p>
          <div className="flex gap-2">
            <button onClick={() => setConfirming(false)} disabled={busy} className={btnGhost}>
              Cancel
            </button>
            <button onClick={submit} disabled={busy} className={btn}>
              {busy ? "Sending…" : "Confirm"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ---- App ----
const TABS = [
  ["home", "Home"],
  ["buildings", "Buildings"],
  ["customers", "Customers"],
  ["wallet", "Wallet"],
];

export default function DashboardTab() {
  const { logout } = useAuth();
  const { data, error, loading, updatedAt, load } = useDashboard();
  const [loggingOut, setLoggingOut] = useState(false);
  const [tab, setTab] = useState("home");
  const [busy, setBusy] = useState(false);

  // Runs one action, shows a toast, then reloads from the server. Returns true when it worked.
  const act = useCallback(
    async (fn, successMessage) => {
      setBusy(true);
      try {
        await fn();
        toast.success(successMessage);
        await load(true);
        return true;
      } catch (e) {
        toast.error(e.message);
        return false;
      } finally {
        setBusy(false);
      }
    },
    [load]
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  const updatedLabel = updatedAt
    ? updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

  return (
    <div className="mx-auto max-w-md px-4 pb-10 pt-6 font-sans tracking-wider">
      <Toaster />

      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">♻ TakaCollect</h1>
          <p className="mb-4 text-lg text-gray-600 dark:text-gray-400">
            {data?.config?.company || "Operator dashboard"}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          <MdLogout className="text-sm" aria-hidden="true" />
          {loggingOut ? "Logging out…" : "Log out"}
        </button>
      </div>

      <div className="mb-3 grid grid-cols-4 rounded-xl bg-gray-200 p-1 dark:bg-gray-700">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={
              "cursor-pointer rounded-lg py-2 text-sm font-semibold transition-colors " +
              (tab === key
                ? "bg-white text-green-700 shadow dark:bg-gray-900 dark:text-green-400"
                : "text-gray-600 dark:text-gray-300")
            }
          >
            {label}
          </button>
        ))}
      </div>

      {data && (
        <div className="mb-4 flex items-center justify-between px-1">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {error ? "Could not refresh. Showing last data." : `Updated ${updatedLabel}`}
          </p>
          <button
            onClick={() => load(true)}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-green-700 hover:bg-green-50 dark:text-green-400 dark:hover:bg-gray-800"
          >
            <MdRefresh aria-hidden="true" /> Refresh
          </button>
        </div>
      )}

      {loading && !data && (
        <div role="status" className="flex justify-center py-16">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-green-600/20 border-t-green-600" />
        </div>
      )}

      {!data && !loading && error && (
        <div className={card + " space-y-3 text-center"}>
          <p className={strong}>Could not load your dashboard</p>
          <p className={muted}>{error}</p>
          <button onClick={() => load()} className={btn}>
            Try again
          </button>
        </div>
      )}

      {data && tab === "home" && <Home data={data} onGo={setTab} />}
      {data && tab === "buildings" && (
        <Buildings buildings={data.buildings} customers={data.customers} busy={busy} act={act} />
      )}
      {data && tab === "customers" && (
        <Customers config={data.config} buildings={data.buildings} customers={data.customers} busy={busy} act={act} />
      )}
      {data && tab === "wallet" && (
        <Wallet
          config={data.config}
          transactions={data.transactions}
          balance={data.balance}
          busy={busy}
          act={act}
        />
      )}
    </div>
  );
}