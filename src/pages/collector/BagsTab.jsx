import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as api from "../../api/collectorApi";
import { card, muted, strong, input, btn, Empty, Spinner, Stat, badgeAmber } from "./ui";

const KINDS = [
  ["stock_in", "Stock in (bought / received)"],
  ["issued", "Issue to customer"],
  ["returned", "Returned by customer"],
  ["adjustment", "Adjust (+ or −)"],
];

export default function BagsTab({ customers, busy, act }) {
  const [state, setState] = useState(null);
  const [f, setF] = useState({ kind: "stock_in", quantity: "", customerId: "", note: "" });

  const reload = useCallback(async () => {
    try { setState(await api.fetchBags()); } catch (e) { toast.error(e.message); }
  }, []);
  useEffect(() => { reload(); }, [reload]);

  const needsCustomer = f.kind === "issued" || f.kind === "returned";

  const submit = async () => {
    const { ok } = await act(() => api.addBagMovement(f), "Saved");
    if (ok) { setF({ ...f, quantity: "", note: "" }); reload(); }
  };

  if (!state) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Bags in stock" value={state.balance} hint={state.lowStock ? "Running low, restock soon" : undefined} />
        <Stat label="Issued this month" value={state.issuedThisMonth} />
        <Stat label="Stocked this month" value={state.stockedThisMonth} />
      </div>

      <div className={card + " space-y-3"}>
        <p className={strong}>Record bag movement</p>
        <select className={input} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
          {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {needsCustomer && (
          <select className={input} value={f.customerId} onChange={(e) => setF({ ...f, customerId: e.target.value })}>
            <option value="">Select customer</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name} · Unit {c.unit}</option>)}
          </select>
        )}
        <input className={input} type="number" placeholder="Number of bags" value={f.quantity}
          onChange={(e) => setF({ ...f, quantity: e.target.value })} />
        <input className={input} placeholder="Note (optional)" value={f.note}
          onChange={(e) => setF({ ...f, note: e.target.value })} />
        <button onClick={submit} disabled={busy || !f.quantity} className={btn}>Save</button>
        <p className={muted}>Bags are included in the monthly fee. This only tracks stock, it does not change what a customer pays.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {state.movements.length === 0 && <Empty title="No movements yet" text="Record your first stock-in above." />}
        {state.movements.map((m) => (
          <div key={m.id} className={card + " flex items-center justify-between gap-2"}>
            <div className="min-w-0">
              <p className={strong}>{m.customer || KINDS.find(([k]) => k === m.kind)?.[1]}</p>
              <p className={muted}>{m.at}{m.building ? ` · ${m.building}` : ""}{m.note ? ` · ${m.note}` : ""}</p>
            </div>
            <span className={badgeAmber}>{m.change > 0 ? "+" : ""}{m.change}</span>
          </div>
        ))}
      </div>
    </div>
  );
}