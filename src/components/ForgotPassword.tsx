"use client";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail } from "lucide-react";
import { api } from "@/lib/api";

/** Password field with a show/hide eye button. Styled for the login card. */
export function PasswordInput({ value, onChange, placeholder = "Enter your password", autoComplete = "current-password" }:
  { value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative mt-1.5">
      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
      <input required minLength={6} type={show ? "text" : "password"} autoComplete={autoComplete} className="lg-in pl-9 pr-10"
        value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
      <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
        aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
    </div>
  );
}

type Step = "email" | "otp" | "password" | "done";

/** Forgot password: email → 6-digit code → new password. Uses /auth/forgot-password, /verify-otp, /reset-password. */
export default function ForgotPassword({ initialEmail, onBack }: { initialEmail: string; onBack: (email?: string) => void }) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0); // seconds before a new code can be asked for

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait(w => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true); setError("");
    try { await fn(); } catch (err) {
      const msg = (err as Error).message;
      const m = msg.match(/wait (\d+) seconds/);
      if (m) {
        // A code was already sent less than a minute ago: go straight to entering it
        setWait(Number(m[1]));
        setStep("otp");
        setInfo("A code was already sent to this email. Enter it below, or ask for a new one when the timer ends.");
        return;
      }
      setError(msg);
    } finally { setBusy(false); }
  };

  const sendCode = () => run(async () => {
    const r = await api<{ message: string }>("/auth/forgot-password", "POST", { email });
    setInfo(r.message); setOtp(""); setWait(60); setStep("otp");
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === "email") return sendCode();
    if (step === "otp") return run(async () => {
      await api("/auth/verify-otp", "POST", { email, otp });
      setInfo(""); setStep("password");
    });
    if (step === "password") {
      if (password !== confirm) return setError("The two passwords don't match");
      return run(async () => {
        await api("/auth/reset-password", "POST", { email, otp, password });
        setStep("done");
      });
    }
  };

  const title = { email: "Forgot password?", otp: "Check your email", password: "Set a new password", done: "Password changed" }[step];
  const sub = {
    email: "Enter your account email and we'll send you a 6-digit code",
    otp: `Enter the 6-digit code sent to ${email}`,
    password: "Choose a new password (at least 6 characters)",
    done: "You can now sign in with your new password",
  }[step];

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="text-center">
        <span className="lg-logo">{step === "done" ? <CheckCircle2 size={26} /> : <KeyRound size={24} />}</span>
        <h1 className="text-3xl font-bold mt-3">{title}</h1>
        <p className="text-sm text-white/70 mt-1">{sub}</p>
      </div>

      {/* step dots */}
      <div className="flex justify-center gap-2">
        {(["email", "otp", "password"] as Step[]).map((s, i) => (
          <span key={s} className={`h-1.5 rounded-full transition-all ${["email", "otp", "password", "done"].indexOf(step) >= i ? "w-8 bg-white" : "w-4 bg-white/30"}`} />
        ))}
      </div>

      {step === "email" && (
        <label className="block">
          <span className="text-sm font-medium">Email</span>
          <div className="relative mt-1.5"><Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <input required type="email" autoComplete="email" autoFocus className="lg-in pl-9" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" /></div>
        </label>
      )}

      {step === "otp" && (
        <>
          {info && <p className="text-sm text-emerald-100 bg-emerald-500/25 rounded-lg px-3 py-2">{info}</p>}
          <label className="block">
            <span className="text-sm font-medium">6-digit code</span>
            <input required autoFocus inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6}
              className="lg-in mt-1.5 text-center text-2xl font-bold tracking-[0.5em]" value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••" />
          </label>
          <p className="text-xs text-white/70 text-center">
            Didn&apos;t get it?{" "}
            {wait > 0 ? <span>Send again in {wait}s</span>
              : <button type="button" disabled={busy} onClick={sendCode} className="font-semibold text-white underline underline-offset-2">Send a new code</button>}
          </p>
        </>
      )}

      {step === "password" && (
        <>
          <label className="block"><span className="text-sm font-medium">New password</span>
            <PasswordInput value={password} onChange={setPassword} placeholder="At least 6 characters" autoComplete="new-password" /></label>
          <label className="block"><span className="text-sm font-medium">Confirm new password</span>
            <PasswordInput value={confirm} onChange={setConfirm} placeholder="Type it again" autoComplete="new-password" /></label>
        </>
      )}

      {error && <p className="text-sm text-rose-100 bg-rose-500/30 rounded-lg px-3 py-2">{error}</p>}

      {step === "done" ? (
        <button type="button" onClick={() => onBack(email)} className="lg-btn w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
          Back to sign in <ArrowRight size={16} />
        </button>
      ) : (
        <button disabled={busy || (step === "otp" && otp.length !== 6)} className="lg-btn w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
          {busy ? <><span className="lg-spin" /> Please wait…</>
            : <>{step === "email" ? "Send code" : step === "otp" ? "Verify code" : "Change password"} <ArrowRight size={16} /></>}
        </button>
      )}

      {step !== "done" && (
        <button type="button" onClick={() => onBack()} className="w-full text-sm text-white/70 hover:text-white flex items-center justify-center gap-1.5">
          <ArrowLeft size={14} /> Back to sign in
        </button>
      )}
    </form>
  );
}
