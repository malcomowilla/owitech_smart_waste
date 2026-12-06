import { useState } from "react";
import toast from "react-hot-toast";
import { MdEdit, MdDelete, MdGroups } from "react-icons/md";
import * as api from "../../api/collectorApi";
import {
  card, muted, strong, input, btn, btnGhost, btnDanger, badgeGreen, ksh, Empty, ConfirmModal, Stat,
} from "./ui";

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

export default function BuildingsTab({ buildings, busy, act, onOpenCustomers }) {
  const [editing, setEditing] = useState(null); // null | "new" | building
  const [removing, setRemoving] = useState(null);

  const totalMonth = buildings.reduce((s, b) => s + b.month, 0);
  const totalAll = buildings.reduce((s, b) => s + b.total, 0);

  const save = async (f) => {
    const { ok } =
      editing === "new"
        ? await act(() => api.createBuilding(f), "Building added")
        : await act(() => api.updateBuilding(editing.id, f), "Building updated");
    if (ok) setEditing(null);
  };

  const remove = async () => {
    const { ok } = await act(() => api.deleteBuilding(removing.id), "Building deleted");
    if (ok) setRemoving(null);
  };

  return (
    <div className="space-y-4">
      {buildings.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <Stat label="All buildings, this month" value={ksh(totalMonth)} />
          <Stat label="All buildings, all time" value={ksh(totalAll)} />
        </div>
      )}

      {editing ? (
        <BuildingForm initial={editing === "new" ? null : editing} busy={busy} onSubmit={save} onCancel={() => setEditing(null)} />
      ) : (
        <button onClick={() => setEditing("new")} className={btn + " md:w-60"}>
          + Add building
        </button>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {buildings.length === 0 && !editing && (
          <Empty title="No buildings yet" text="Add the first building you collect garbage from." />
        )}

        {buildings.map((b) => {
          const rate = b.customers ? Math.round((b.paidCustomers / b.customers) * 100) : 0;
          return (
            <div key={b.id} className={card + " space-y-3"}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={strong}>{b.name}</p>
                  <p className={muted}>
                    {b.area} · {b.units || "?"} units
                  </p>
                </div>
                <span className={badgeGreen}>{b.customers} customer(s)</span>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 dark:border-gray-700">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
                  <p className="text-xl font-bold tabular-nums text-green-600 dark:text-green-400">{ksh(b.month)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">All time</p>
                  <p className="text-xl font-bold tabular-nums text-gray-900 dark:text-white">{ksh(b.total)}</p>
                </div>
              </div>

              {b.customers > 0 && (
                <div>
                  <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-700">
                    <div className="h-2 rounded-full bg-green-500" style={{ width: `${rate}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    {b.paidCustomers} paid · {b.partialCustomers} partial · {b.unpaidCustomers} not paid this month
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                <button onClick={() => onOpenCustomers(b.id)} className={btnGhost}>
                  <MdGroups aria-hidden="true" /> Customers
                </button>
                <button onClick={() => setEditing(b)} className={btnGhost}>
                  <MdEdit aria-hidden="true" /> Edit
                </button>
                <button onClick={() => setRemoving(b)} className={btnDanger} aria-label="Delete building">
                  <MdDelete aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {removing && (
        <ConfirmModal
          title="Delete building?"
          message={`"${removing.name}" will be removed. A building that still has customers cannot be deleted. Its past payments stay in your reports.`}
          confirmLabel="Delete"
          busy={busy}
          onConfirm={remove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}