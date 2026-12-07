import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as api from "../../api/collectorApi";
import {
  card, muted, strong, btn, btnGhost, btnDanger, ksh, monthKey, monthLabel, shiftMonth, Empty, Modal,
  ConfirmModal, Segmented, Spinner, Stat, StatusBadge,
} from "./ui";
import InvoiceView from "./InvoiceView";

export default function InvoicesTab({ config, customers, busy, act }) {
  const [month, setMonth] = useState(monthKey());
  const [state, setState] = useState({ invoices: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [viewing, setViewing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [bulkOpen, setBulkOpen] = useState(false);

  const reload = useCallback(async () => {
    try {
      const r = await api.fetchInvoices(month);
      setState({ invoices: r.invoices, summary: r.summary });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    setLoading(true);
    reload();
  }, [reload]);

  const { invoices, summary } = state;
  const visible = filter === "all" ? invoices : invoices.filter((i) => i.status === filter);
  const count = (s) => invoices.filter((i) => i.status === s).length;

  const generateAll = async () => {
    const { ok, result } = await act(() => api.createBulkInvoices({ month }), "");
    if (ok) {
      toast.success(`${result.created} invoice(s) created, ${result.skipped} already existed`);
      setBulkOpen(false);
      reload();
    }
  };

  const remove = async () => {
    const { ok } = await act(() => api.deleteInvoice(removing.id), "Invoice deleted");
    if (ok) {
      setRemoving(null);
      reload();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button onClick={() => setMonth(shiftMonth(month, -1))} className={btnGhost + " !flex-none px-4"} aria-label="Previous month">
          ‹
        </button>
        <p className="text-lg font-bold text-gray-900 dark:text-white">{monthLabel(month)}</p>
        <button
          onClick={() => setMonth(shiftMonth(month, 1))}
          disabled={month >= monthKey()}
          className={btnGhost + " !flex-none px-4"}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Invoices" value={summary.count} />
          <Stat label="Billed" value={ksh(summary.billed)} />
          <Stat label="Collected" value={ksh(summary.collected)} />
          <Stat label="Outstanding" value={ksh(summary.outstanding)} />
        </div>
      )}

      <button onClick={() => setBulkOpen(true)} disabled={!customers.length || busy} className={btn + " md:w-72"}>
        Generate invoices for all customers
      </button>

      {invoices.length > 0 && (
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: invoices.length },
            { value: "unpaid", label: "Not paid", count: count("unpaid") },
            { value: "partial", label: "Partial", count: count("partial") },
            { value: "paid", label: "Paid", count: count("paid") },
          ]}
        />
      )}

      {loading ? (
        <Spinner />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {invoices.length === 0 && (
            <Empty
              title={`No invoices for ${monthLabel(month)}`}
              text="Generate them for everyone above, or use the Invoice button on a customer."
            />
          )}
          {invoices.length > 0 && visible.length === 0 && <Empty title="No match" text="Nothing in this filter." />}

          {visible.map((i) => (
            <div key={i.id} className={card + " space-y-3"}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className={strong}>{i.customer || "Deleted customer"}</p>
                  <p className={muted}>
                    {i.building ? `${i.building} · ` : ""}Unit {i.unit}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{i.number}</p>
                </div>
                <StatusBadge status={i.status} />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Monthly fee · due {i.dueOn}</span>
                <span className="font-semibold tabular-nums text-gray-900 dark:text-white">
                  {ksh(i.paid)} / {ksh(i.total)}
                </span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setViewing(i)} className={btnGhost}>
                  View / print
                </button>
                <button onClick={() => setRemoving(i)} className={btnDanger}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {bulkOpen && (
        <Modal title={`Invoices for ${monthLabel(month)}`} onClose={() => setBulkOpen(false)}>
          <p className={muted}>
            Creates one invoice per customer ({customers.length}). Customers who already have one for this month are
            skipped. Each invoice is the customer's monthly fee, {ksh(config.monthlyFee)} by default.
          </p>
          <div className="flex gap-2">
            <button onClick={() => setBulkOpen(false)} disabled={busy} className={btnGhost}>
              Cancel
            </button>
            <button onClick={generateAll} disabled={busy} className={btn}>
              {busy ? "Creating…" : "Generate"}
            </button>
          </div>
        </Modal>
      )}

      {removing && (
        <ConfirmModal
          title="Delete invoice?"
          message={`Invoice ${removing.number} for ${removing.customer || "this customer"} will be removed. Payments are not affected.`}
          confirmLabel="Delete"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setRemoving(null)}
        />
      )}

      {viewing && <InvoiceView invoice={viewing} config={config} onClose={() => setViewing(null)} />}
    </div>
  );
}