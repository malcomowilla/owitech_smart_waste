import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import toast, { Toaster } from "react-hot-toast";
import { MdLogout, MdRefresh, MdHelpOutline, MdPersonOutline, MdArrowBack } from "react-icons/md";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/collectorApi";
import { card, muted, strong, btn, Spinner } from "../pages/collector/ui";
import OverviewTab from "../pages/collector/OverviewTab";
import BuildingsTab from "../pages/collector/BuildingsTab";
import CustomersTab from "../pages/collector/CustomersTab";
import InvoicesTab from "../pages/collector/InvoicesTab";
import WalletTab from "../pages/collector/WalletTab";
import ReportsTab from "../pages/collector/ReportsTab";
import BagsTab from "../pages/collector/BagsTab";
import ScheduleTab from "../pages/collector/ScheduleTab";
import AccountingTab from "../pages/collector/AccountingTab";
import ProfileTab from "../pages/collector/ProfileTab";
import GuideTour, { buildSteps, tourSeen, markTourSeen } from "../pages/collector/GuideTour";
import MarketTab from "../pages/collector/MarketTab";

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

const TABS = [
  ["overview", "Overview"],
  ["buildings", "Buildings"],
  ["customers", "Customers"],
  ["invoices", "Invoices"],
  ["bags", "Bags"],
   ["market", "Market"],
  ["schedule", "Schedule"],
  ["wallet", "Wallet"],
   

  ["accounting", "Accounting"],
];

const menuItem =
  "flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-sm font-medium text-gray-700 " +
  "hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700";

export default function DashboardTab() {
  const { logout } = useAuth();
  const { data, error, loading, updatedAt, load } = useDashboard();
  const [loggingOut, setLoggingOut] = useState(false);
  const [busy, setBusy] = useState(false);
  const [presetBuilding, setPresetBuilding] = useState("all");
  const [tab, setTabState] = useState(() => {
    const fromHash = window.location.hash.slice(1);
    return TABS.some(([key]) => key === fromHash) ? fromHash : "overview";
  });

  // ---- profile menu (top right) and profile page ----
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // ---- guided tour ----
  const [tourOpen, setTourOpen] = useState(false);
  const autoChecked = useRef(false);

  // opens by itself once, only for a brand-new account (no buildings and no customers yet)
  useEffect(() => {
    if (!data || autoChecked.current) return;
    autoChecked.current = true;
    if (!tourSeen() && data.buildings.length === 0 && data.customers.length === 0) setTourOpen(true);
  }, [data]);

  const tourSteps = useMemo(
    () => (data ? buildSteps(data.config, TABS.map(([key]) => key)) : []),
    [data?.config?.paybill, data?.config?.monthlyFee] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // remembers the tab after a refresh; choosing any tab leaves the profile page
  const setTab = (key) => {
    setShowProfile(false);
    setTabState(key);
    window.history.replaceState(null, "", `#${key}`);
  };

  const openCustomers = (buildingId = "all") => {
    setPresetBuilding(buildingId);
    setTab("customers");
  };

  // Runs one action, shows a toast, then reloads from the server. Resolves to { ok, result }.
  const act = useCallback(
    async (fn, successMessage) => {
      setBusy(true);
      try {
        const result = await fn();
        if (successMessage) toast.success(successMessage);
        await load(true);
        return { ok: true, result };
      } catch (e) {
        toast.error(e.message);
        return { ok: false };
      } finally {
        setBusy(false);
      }
    },
    [load]
  );

  const handleLogout = async () => {
    setMenuOpen(false);
    setLoggingOut(true);
    await logout();
  };

  const closeTour = () => {
    markTourSeen();
    setTourOpen(false);
    setTab("overview");
  };

  const updatedLabel = updatedAt ? updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
  const ownerName = data?.config?.ownerName;
  const initial = (ownerName || data?.config?.company || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-md px-4 pb-10 pt-6 font-sans tracking-wider md:max-w-3xl lg:max-w-4xl">
      <Toaster />

      {/* Header: brand on the left, profile menu on the right */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">♻ TakaCollect</h1>
          <p className="mb-4 truncate text-lg text-gray-600 dark:text-gray-400">{data?.config?.company || "Operator dashboard"}</p>
        </div>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            disabled={!data}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Open profile menu"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-green-600 text-lg font-bold text-white shadow transition hover:bg-green-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-green-500/30 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-green-500 dark:text-gray-950 dark:hover:bg-green-400"
          >
            {initial}
          </button>

          {menuOpen && data && (
            <div
              role="menu"
              className="absolute right-0 top-14 z-40 w-64 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-700">
                <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">{ownerName || "Your account"}</p>
                {data.config.email && <p className="truncate text-xs text-gray-500 dark:text-gray-400">{data.config.email}</p>}
                <p className="truncate text-xs text-gray-500 dark:text-gray-400">{data.config.company}</p>
              </div>
              <button
                role="menuitem"
                onClick={() => { setMenuOpen(false); setShowProfile(true); }}
                className={menuItem}
              >
                <MdPersonOutline className="text-lg" aria-hidden="true" /> My profile
              </button>
              <button
                role="menuitem"
                onClick={() => { setMenuOpen(false); setShowProfile(false); setTourOpen(true); }}
                className={menuItem}
              >
                <MdHelpOutline className="text-lg" aria-hidden="true" /> Help &amp; guide
              </button>
              <button
                role="menuitem"
                onClick={handleLogout}
                disabled={loggingOut}
                className={menuItem + " border-t border-gray-100 !text-red-600 disabled:opacity-60 dark:border-gray-700 dark:!text-red-400"}
              >
                <MdLogout className="text-lg" aria-hidden="true" /> {loggingOut ? "Logging out…" : "Log out"}
              </button>
            </div>
          )}
        </div>
      </div>

      {loading && !data && <Spinner />}

      {!data && !loading && error && (
        <div className={card + " space-y-3 text-center"}>
          <p className={strong}>Could not load your dashboard</p>
          <p className={muted}>{error}</p>
          <button onClick={() => load()} className={btn}>
            Try again
          </button>
        </div>
      )}

      {/* Profile page (replaces the dashboard until you go back) */}
      {data && showProfile && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setShowProfile(false)}
            className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-green-700 hover:underline dark:text-green-400"
          >
            <MdArrowBack aria-hidden="true" /> Back to dashboard
          </button>
          <ProfileTab busy={busy} act={act} />
        </div>
      )}

      {/* Dashboard */}
      {!showProfile && (
        <>
          <nav className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-gray-200 p-1 dark:bg-gray-700">
            {TABS.map(([key, label]) => (
              <button
                key={key}
                data-tour={`tab-${key}`}
                onClick={() => (key === "customers" ? openCustomers("all") : setTab(key))}
                className={
                  "flex-1 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-colors " +
                  (tab === key
                    ? "bg-white text-green-700 shadow dark:bg-gray-900 dark:text-green-400"
                    : "text-gray-600 dark:text-gray-300")
                }
              >
                {label}
              </button>
            ))}
          </nav>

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

          {data && tab === "overview" && <OverviewTab data={data} refreshKey={updatedAt?.getTime()} onGo={setTab} />}
          {data && tab === "buildings" && (
            <BuildingsTab buildings={data.buildings} busy={busy} act={act} onOpenCustomers={openCustomers} />
          )}
          {data && tab === "customers" && (
            <CustomersTab
              key={presetBuilding}
              config={data.config}
              buildings={data.buildings}
              customers={data.customers}
              busy={busy}
              act={act}
              initialBuilding={presetBuilding}
            />
          )}
          {data && tab === "invoices" && (
            <InvoicesTab config={data.config} customers={data.customers} busy={busy} act={act} />
          )}
          {data && tab === "bags" && <BagsTab customers={data.customers} busy={busy} act={act} />}
          {data && tab === "market" && <MarketTab />}
          {data && tab === "schedule" && <ScheduleTab busy={busy} act={act} />}
          {data && tab === "wallet" && (
            <WalletTab config={data.config} transactions={data.transactions} balance={data.balance} busy={busy} act={act} />
          )}
          {data && tab === "reports" && <ReportsTab />}
          {data && tab === "accounting" && <AccountingTab busy={busy} act={act} />}
        </>
      )}

      {tourOpen && data && tourSteps.length > 0 && (
        <GuideTour steps={tourSteps} onStep={(s) => s.tab && setTab(s.tab)} onClose={closeTour} />
      )}
    </div>
  );
}


