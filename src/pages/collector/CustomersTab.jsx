import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { MdSearch, MdContentCopy, MdEdit, MdDelete } from "react-icons/md";
import * as api from "../../api/collectorApi";
import {
  card, muted, strong, input, btn, btnOutline, btnGhost, btnDanger, badgeGreen, badgeGray, ksh, monthKey,
  monthLabel, Empty, Modal, ConfirmModal, Segmented, StatusBadge,
} from "./ui";
import InvoiceView from "./InvoiceView";

function CustomerForm({ buildings, customers, initial, busy, onSubmit, onCancel }) {
  const [f, setF] = useState({
    name: initial?.name || "",
    phone: initial?.phone || "",
     buildingId: initial?.buildingId || buildings[0]?.id,
    unit: initial?.unit || "",
    monthlyFee: initial?.customFee ? String(initial.fee) : "",
  });

  // same name already registered (maybe in another building): helps avoid duplicates
  const twins = f.name.trim()
    ? customers.filter((c) => c.id !== initial?.id && c.name.trim().toLowerCase() === f.name.trim().toLowerCase())
    : [];

  const submit = () => {
    if (!f.name.trim() || !f.unit.trim()) return toast.error("Customer name and unit are required");
    onSubmit({ ...f, buildingId: Number(f.buildingId) });
  };

  return (
    <div className={card + " space-y-3"}>
      <input className={input} placeholder="Customer name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      {twins.length > 0 && (
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Heads up: a customer with this name already exists (
          {twins.map((t) => `${t.accountCode}, Unit ${t.unit}`).join("; ")}). Each customer has their own payment code.
        </p>
      )}
      <input className={input} type="tel" placeholder="Phone (for SMS receipts)" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      <select className={input} value={f.buildingId} onChange={(e) => setF({ ...f, buildingId: e.target.value })}>
        {buildings.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
      <input className={input} placeholder="House / unit no." value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} />
            <input
        className={input}
        type="number"
        min="1"
        placeholder="Monthly fee (leave blank for KSh 200)"
        value={f.monthlyFee}
        onChange={(e) => setF({ ...f, monthlyFee: e.target.value })}
      />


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

export default function CustomersTab({ config, buildings, customers, busy, act, initialBuilding = "all" }) {
  const [editing, setEditing] = useState(null); // null | "new" | customer
  const [removing, setRemoving] = useState(null);
  const [cashFor, setCashFor] = useState(null);
  const [cashAmount, setCashAmount] = useState("");
  const [invoice, setInvoice] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [buildingFilter, setBuildingFilter] = useState(String(initialBuilding));

  const buildingName = (id) => buildings.find((b) => b.id === id)?.name;

  // building + search first, then the paid / not paid filter on top (so the counts stay useful)
  const base = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (buildingFilter !== "all" && c.buildingId !== Number(buildingFilter)) return false;
      if (!q) return true;
      return [c.name, c.unit, c.phone, c.accountCode].some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [customers, search, buildingFilter]);

  const count = (s) => base.filter((c) => c.payStatus === s).length;
  const visible = status === "all" ? base : base.filter((c) => c.payStatus === status);

  const save = async (f) => {
    const { ok } =
      editing === "new"
        ? await act(() => api.createCustomer(f), "Customer added")
        : await act(() => api.updateCustomer(editing.id, f), "Customer updated");
    if (ok) setEditing(null);
  };

  const remove = async () => {
    const { ok } = await act(() => api.deleteCustomer(removing.id), "Customer deleted");
    if (ok) setRemoving(null);
  };

  const openCash = (c) => {
    setCashFor(c);
    setCashAmount(String(c.shortBy > 0 ? c.shortBy : c.fee));
  };

  const saveCash = async () => {
    const { ok } = await act(() => api.recordCashPayment(cashFor.id, cashAmount), "Cash payment recorded");
    if (ok) setCashFor(null);
  };

  const openInvoice = async (c) => {
    const { ok, result } = await act(
      () => api.createInvoice({ customerId: c.id, month: monthKey() }),
      "Invoice ready"
    );
    if (ok) setInvoice(result.invoice);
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
          customers={customers}
          initial={editing === "new" ? null : editing}
          busy={busy}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button onClick={() => setEditing("new")} disabled={!buildings.length} className={btn + " md:w-60"}>
          {buildings.length ? "+ Add customer" : "Add a building first"}
        </button>
      )}

      {customers.length > 0 && (
        <div className="space-y-2">
          <p className={muted}>Payment status for {monthLabel(monthKey())}</p>
          <Segmented
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All", count: base.length },
              { value: "paid", label: "Paid", count: count("paid") },
              { value: "partial", label: "Partial", count: count("partial") },
              { value: "unpaid", label: "Not paid", count: count("unpaid") },
            ]}
          />
          <div className="grid gap-2 md:grid-cols-2">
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
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {customers.length === 0 && !editing && (
          <Empty title="No customers yet" text="Add a customer to give them a payment code." />
        )}
        {customers.length > 0 && visible.length === 0 && <Empty title="No match" text="Try a different filter or search." />}

        {visible.map((c) => (
          <div key={c.id} className={card + " space-y-3"}>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className={strong}>{c.name}</p>
                <p className={muted}>
                  {buildingName(c.buildingId)} · Unit {c.unit}
                </p>
                {c.phone && <p className={muted}>{c.phone}</p>}
              </div>
              <StatusBadge status={c.payStatus} />
            </div>

            <div className="rounded-xl bg-gray-50 px-3 py-2 text-sm dark:bg-gray-900">
              <p className="text-gray-700 dark:text-gray-200">
                {c.payStatus === "paid" && `Paid ${ksh(c.paidThisMonth)} this month`}
                {c.payStatus === "partial" && `Paid ${ksh(c.paidThisMonth)}, short by ${ksh(c.shortBy)}`}
                {c.payStatus === "unpaid" && `Nothing paid this month (${ksh(c.fee)} due)`}                
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {c.lastPaidAt ? `Last payment ${c.lastPaidAt}` : "No payments yet"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
                            <span className={c.bagsIssued > 0 ? badgeGreen : badgeGray}>
                {c.bagsIssued > 0 ? `${c.bagsIssued} bag(s) issued` : "No bags issued"}
              </span>

            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 px-3 py-2 dark:border-gray-700">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Paybill {config.paybill} · Account number</p>
                <p className="text-lg font-bold tracking-wider text-gray-900 dark:text-white">{c.accountCode}</p>
              </div>
              <button
                onClick={() => copyInstructions(c)}
                aria-label="Copy payment instructions"
                className="rounded-lg p-2 text-xl text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <MdContentCopy />
              </button>
            </div>

            <div className="flex gap-2">
              <button onClick={() => openCash(c)} className={btnOutline}>
                Cash paid
              </button>
              <button onClick={() => openInvoice(c)} disabled={busy} className={btnGhost}>
                Invoice
              </button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditing(c)} className={btnGhost}>
                <MdEdit aria-hidden="true" /> Edit
              </button>
              <button onClick={() => setRemoving(c)} className={btnDanger}>
                <MdDelete aria-hidden="true" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {cashFor && (
        <Modal title={`Cash from ${cashFor.name}`} onClose={() => setCashFor(null)}>
          <p className={muted}>
            Recorded as a cash payment: it counts toward this month's fee and shows in reports as cash, but it does
            not go into your wallet.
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
          message={`"${removing.name}" will be removed. Past payments stay in your wallet history and reports. If they pay with code ${removing.accountCode} later, the payment will need manual allocation.`}
          confirmLabel="Delete"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setRemoving(null)}
        />
      )}

      {invoice && <InvoiceView invoice={invoice} config={config} onClose={() => setInvoice(null)} />}
    </div>
  );
}