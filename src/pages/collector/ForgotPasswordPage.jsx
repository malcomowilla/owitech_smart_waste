import { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import * as api from "../../api/collectorApi";
import { card, muted, strong, input, btn, btnGhost } from "./ui";

export default function ForgotPasswordPage({ onBack = () => window.location.assign("/login") }) {
  const [step, setStep] = useState("request"); // request | reset | done
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn, onOk) => {
    setBusy(true);
    try {
      const r = await fn();
      onOk(r);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    run(() => api.forgotPassword(email.trim()), () => {
      toast.success("If that email is registered, a code is on its way");
      setStep("reset");
    });

  const saveNew = () => {
    if (password !== again) return toast.error("The two passwords do not match");
    run(() => api.resetPassword({ identifier: email.trim(), code: code.trim(), password }), () => setStep("done"));
  };

  return (
    <div className="mx-auto max-w-md px-4 pt-12 font-sans">
      <Toaster />
      <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">♻ TakaCollect</h1>

      {step === "request" && (
        <div className={card + " space-y-3"}>
          <p className={strong}>Forgot your password?</p>
          <p className={muted}>Enter the email address you registered with. We will email you a 6-digit code.</p>
          <input
            className={input} type="email" autoComplete="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
          <button onClick={sendCode} disabled={busy || !email.trim()} className={btn}>
            {busy ? "Sending…" : "Send code"}
          </button>
          <button type="button" onClick={onBack} className="block w-full cursor-pointer text-center text-sm font-semibold text-green-700 dark:text-green-400">
            Back to log in
          </button>
        </div>
      )}

      {step === "reset" && (
        <div className={card + " space-y-3"}>
          <p className={strong}>Check your email</p>
          <p className={muted}>Enter the 6-digit code we sent to {email.trim()}. It lasts 15 minutes. Check your spam folder if you do not see it.</p>
          <input className={input} inputMode="numeric" maxLength={6} placeholder="6-digit code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
          <input className={input} type="password" autoComplete="new-password" placeholder="New password (at least 8 characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
          <input className={input} type="password" autoComplete="new-password" placeholder="Repeat new password" value={again} onChange={(e) => setAgain(e.target.value)} />
          <button onClick={saveNew} disabled={busy || code.length !== 6 || password.length < 8 || !again} className={btn}>
            {busy ? "Saving…" : "Set new password"}
          </button>
          <button onClick={sendCode} disabled={busy} className={btnGhost + " w-full"}>
            Send a new code
          </button>
        </div>
      )}

      {step === "done" && (
        <div className={card + " space-y-3 text-center"}>
          <p className={strong}>Password changed</p>
          <p className={muted}>You can log in with your new password. For your security, withdrawals are paused for 24 hours.</p>
          <button onClick={onBack} className={btn}>Go to log in</button>
        </div>
      )}
    </div>
  );
}