import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as api from "../../api/collectorApi";
import { card, muted, strong, input, btn, btnOutline, btnDanger, badgeGreen, badgeAmber, badgeRed, Empty, Spinner } from "./ui";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PICKUP_BADGE = { pending: badgeAmber, done: badgeGreen, missed: badgeRed };

function BuildingSchedule({ b, busy, act, onSaved }) {
  const [days, setDays] = useState(b.weekdays);
  const [time, setTime] = useState(b.startTime || "");
  const [note, setNote] = useState(b.note || "");
  const toggle = (d) => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]));

  const save = async () => {
    const { ok } = await act(() => api.saveSchedule(b.id, { weekdays: days, start_time: time, note }), "Schedule saved");
    if (ok) onSaved();
  };

  return (
    <div className={card + " space-y-3"}>
      <div>
        <p className={strong}>{b.name}</p>
        <p className={muted}>{b.area}</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {DAYS.map((label, d) => (
          <button key={d} type="button" onClick={() => toggle(d)}
            className={"rounded-lg px-3 py-1.5 text-sm font-semibold cursor-pointer " +
              (days.includes(d) ? "bg-green-600 text-white" : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200")}>
            {label}
          </button>
        ))}
      </div>
      <input className={input} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      <input className={input} placeholder="Note (e.g. bins out by 6am)" value={note} onChange={(e) => setNote(e.target.value)} />
      <button onClick={save} disabled={busy} className={btn}>Save schedule</button>
    </div>
  );
}

export default function ScheduleTab({ busy, act }) {
  const [state, setState] = useState(null);
  const reload = useCallback(async () => {
    try { setState(await api.fetchSchedules()); } catch (e) { toast.error(e.message); }
  }, []);
  useEffect(() => { reload(); }, [reload]);

  const mark = async (id, status) => {
    const { ok } = await act(() => api.markPickup({ building_id: id, status }), "Updated");
    if (ok) reload();
  };

  if (!state) return <Spinner />;

  return (
    <div className="space-y-4">
      <div className={card + " space-y-3"}>
        <p className={strong}>Today's collections</p>
        {state.dueToday.length === 0 && <p className={muted}>Nothing scheduled today.</p>}
        {state.dueToday.map((b) => (
          <div key={b.id} className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-700">
            <div className="min-w-0">
              <p className={strong}>{b.name}</p>
              <p className={muted}>{b.area}{b.startTime ? ` · ${b.startTime}` : ""}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={PICKUP_BADGE[b.status]}>{b.status}</span>
              <button onClick={() => mark(b.id, "done")} disabled={busy} className={btnOutline + " !flex-none px-3"}>Done</button>
              <button onClick={() => mark(b.id, "missed")} disabled={busy} className={btnDanger + " !flex-none px-3"}>Missed</button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {state.buildings.length === 0 && <Empty title="No buildings" text="Add a building first." />}
        {state.buildings.map((b) => (
          <BuildingSchedule key={b.id} b={b} busy={busy} act={act} onSaved={reload} />
        ))}
      </div>
    </div>
  );
}