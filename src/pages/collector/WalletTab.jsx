
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MdSearch } from "react-icons/md";
import * as api from "../../api/collectorApi";
import {
  card, muted, strong, input, btn, btnGhost, badgeAmber, badgeGreen, badgeRed, ksh, Empty, Modal, Segmented,
} from "./ui";

const STATUS_BADGE = {
  pending: ["Pending", badgeAmber],
  completed: ["Paid", badgeGreen],
  failed: ["Failed", badgeRed],
};

const titleOf = (t) =>
  t.type === "payment"
    ? `Payment - ${t.customer || t.label}${t.building ? ` (${t.building})` : ""}`
    : `Withdrawal - ${t.phone || "M-Pesa"}`;

export default function WalletTab({ config, transactions, balance, busy, act }) {
  const [amount, setAmount] = useState("");
  const [password, setPassword] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const canWithdraw = balance >= config.minWithdrawal;
  const requested = amount ? Number(amount) : balance;

  const submit = async () => {
    const { ok } = await act(() => api.requestWithdrawal({ amount, password }), "Withdrawal requested");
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

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((t) => {
      if (filter === "payment" && t.type !== "payment") return false;
      if (filter === "withdrawal" && t.type !== "withdrawal") return false;
      if (!q) return true;
      return [titleOf(t), t.reference, t.accountCode].some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [transactions, filter, search]);

  return (
    <div className="space-y-4">
      <div className={card + " space-y-3 md:max-w-md"}>
        <div>
          <p className={muted}>Available to withdraw</p>
          <p className="text-4xl font-bold tabular-nums text-green-600 dark:text-green-400">{ksh(balance)}</p>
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

      <div className="space-y-2">
        <h3 className="px-1 font-semibold text-gray-900 dark:text-white">Activity log</h3>
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "payment", label: "Payments" },
            { value: "withdrawal", label: "Withdrawals" },
          ]}
        />
        <div className="relative">
          <MdSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-gray-400" aria-hidden="true" />
          <input
            className={input + " pl-10"}
            placeholder="Search customer, building or M-Pesa code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {transactions.length === 0 && (
          <Empty title="Nothing yet" text="Payments from the paybill will appear here automatically." />
        )}
        {transactions.length > 0 && visible.length === 0 && <Empty title="No match" text="Try a different filter." />}

        {visible.map((t) => {
          const isPayment = t.type === "payment";
          const isCash = t.source === "cash";
          const [statusLabel, statusClass] = STATUS_BADGE[t.status] || [t.status, badgeGreen];
          return (
            <div key={t.id} className={card}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className={strong + " break-words"}>{titleOf(t)}</p>
                  <p className={muted}>
                    {t.date} · {t.clock}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {isPayment
                      ? [
                          isCash ? "Cash (not in wallet)" : `M-Pesa ${t.reference || ""}`,
                          t.unit && `Unit ${t.unit}`,
                          !isCash && t.fee > 0 && `fee ${ksh(t.fee)}`,
                          t.packs > 0 && `${t.packs} pack(s)`,
                        ]
                          .filter(Boolean)
                          .join(" · ")
                      : "Requested from your dashboard"}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={
                      "font-bold tabular-nums " +
                      (isPayment && !isCash ? "text-green-600 dark:text-green-400" : "text-gray-700 dark:text-gray-300")
                    }
                  >
                    {isPayment ? (isCash ? "" : "+") + ksh(t.gross) : "−" + ksh(t.net)}
                  </p>
                  {!isPayment && <span className={statusClass + " mt-1 inline-block"}>{statusLabel}</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {transactions.length >= 200 && (
        <p className="px-1 text-xs text-gray-500 dark:text-gray-400">
          Showing the latest 200 entries. Download the full ledger from the Reports tab.
        </p>
      )}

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