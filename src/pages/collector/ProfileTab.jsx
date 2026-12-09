import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import * as api from "../../api/collectorApi";
import { card, muted, strong, input, btn, Spinner } from "./ui";

const Field = ({ label, value }) => (
  <div>
    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
    <p className="text-sm text-gray-900 dark:text-white">{value || "-"}</p>
  </div>
);

export default function ProfileTab({ busy, act }) {
  const [profile, setProfile] = useState(null);
  const [username, setUsername] = useState("");
  const [nameCheck, setNameCheck] = useState("");
  const [pw, setPw] = useState({ current: "", next: "", again: "" });

  const reload = useCallback(async () => {
    try {
      const p = await api.fetchProfile();
      setProfile(p);
      setUsername(p.username || "");
    } catch (e) {
      toast.error(e.message);
    }
  }, []);
  useEffect(() => { reload(); }, [reload]);

  if (!profile) return <Spinner />;

  const saveUsername = async () => {
    const { ok } = await act(() => api.updateProfile({ username, currentPassword: nameCheck }), "Username updated");
    if (ok) { setNameCheck(""); reload(); }
  };

  const savePassword = async () => {
    if (pw.next !== pw.again) return toast.error("The two new passwords do not match");
    const { ok } = await act(
      () => api.changePassword({ currentPassword: pw.current, password: pw.next, confirmation: pw.again }),
      "Password changed"
    );
    if (ok) { setPw({ current: "", next: "", again: "" }); reload(); }
  };

  return (
    <div className="space-y-4">
      <div className={card + " space-y-3"}>
        <p className={strong}>Your account</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Company" value={profile.company} />
          <Field label="Email" value={profile.email} />
          <Field label="Payout phone (M-Pesa)" value={profile.phone} />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Your withdrawals always go to this phone number. To change it, contact support.
        </p>
      </div>

      <div className={card + " space-y-3"}>
        <p className={strong}>Change username</p>
        <input className={input} placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
        <input className={input} type="password" autoComplete="current-password" placeholder="Current password" value={nameCheck} onChange={(e) => setNameCheck(e.target.value)} />
        <button onClick={saveUsername} disabled={busy || !username.trim() || !nameCheck || username === profile.username} className={btn}>
          Save username
        </button>
      </div>

      <div className={card + " space-y-3"}>
        <p className={strong}>Change password</p>
        <input className={input} type="password" autoComplete="current-password" placeholder="Current password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
        <input className={input} type="password" autoComplete="new-password" placeholder="New password (at least 8 characters)" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
        <input className={input} type="password" autoComplete="new-password" placeholder="Repeat new password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} />
        <button onClick={savePassword} disabled={busy || !pw.current || pw.next.length < 8 || !pw.again} className={btn}>
          Change password
        </button>
        <p className={muted}>
          For your security, withdrawals are paused for 24 hours after a password change.
          {profile.withdrawalsPausedUntil && ` Yours resume ${new Date(profile.withdrawalsPausedUntil).toLocaleString()}.`}
        </p>
      </div>
    </div>
  );
}