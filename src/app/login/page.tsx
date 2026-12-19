"use client";
import { useState } from "react";
import { Briefcase, Crown, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/components/Providers";
import { ThemeSwitch } from "@/components/Topbar";

const DEMO = [
  { label: "CEO / Boss", email: "ceo@hrms.com", pw: "ceo123", icon: Crown, tone: "rose" },
  { label: "Company (HR)", email: "admin@hrms.com", pw: "admin123", icon: ShieldCheck, tone: "" },
  { label: "Employee", email: "arman@company.com", pw: "emp123", icon: User, tone: "emerald" },
  { label: "Client", email: "client@hrms.com", pw: "client123", icon: Briefcase, tone: "amber" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await login(email, password); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left: 3D brand panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden">
        <div className="flex items-center gap-3"><span className="icon-3d w-11 h-11 text-xl font-black">H</span><span className="text-2xl font-bold">HR<span className="text-brand2">MS</span></span></div>
        <div className="relative h-80" style={{ perspective: 1000 }}>
          {[{ t: "Payroll", v: "BDT 6.4L", c: "", x: 0, y: 0, r: -12 }, { t: "Attendance", v: "94%", c: "emerald", x: 170, y: 70, r: 8 }, { t: "Leave", v: "3 pending", c: "amber", x: 40, y: 170, r: -4 }].map(b => (
            <div key={b.t} className="card-3d absolute p-5 w-56" style={{ left: b.x, top: b.y, transform: `rotateY(${b.r}deg) rotateX(8deg)` }}>
              <div className={`icon-3d ${b.c} w-10 h-10 mb-3`}>{b.t[0]}</div>
              <p className="text-sm text-muted">{b.t}</p><p className="text-2xl font-bold">{b.v}</p>
            </div>
          ))}
        </div>
        <div>
          <h2 className="text-4xl font-bold leading-tight">Manage your people,<br /><span className="text-brand2">all in one place.</span></h2>
          <p className="text-muted mt-3">Employees, attendance, leave, payroll and hiring — with separate access for CEO, HR, employees and clients.</p>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="flex justify-end mb-4"><ThemeSwitch /></div>
          <form onSubmit={submit} className="card p-8 space-y-4">
            <div>
              <h1 className="text-2xl font-bold">Welcome back 👋</h1>
              <p className="text-sm text-muted mt-1">Log in to your HRMS account</p>
            </div>
            <label className="block">
              <span className="text-sm text-muted">Email</span>
              <div className="relative mt-1"><Mail size={16} className="absolute left-3 top-2.5 text-muted" />
                <input required type="email" autoComplete="email" className="input pl-9" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" /></div>
            </label>
            <label className="block">
              <span className="text-sm text-muted">Password</span>
              <div className="relative mt-1"><Lock size={16} className="absolute left-3 top-2.5 text-muted" />
                <input required type="password" autoComplete="current-password" className="input pl-9" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••" /></div>
            </label>
            {error && <p className="text-sm text-rose-500 bg-rose-500/10 rounded-lg px-3 py-2">{error}</p>}
            <button disabled={busy} className="btn w-full !py-2.5">{busy ? "Logging in…" : "Log in"}</button>
          </form>

          <p className="text-xs text-muted mt-6 mb-2 text-center">Demo accounts (after running <code>npm run seed</code>) — click to fill</p>
          <div className="grid grid-cols-2 gap-3">
            {DEMO.map(d => (
              <button key={d.email} type="button" onClick={() => { setEmail(d.email); setPassword(d.pw); }} className="card-3d p-3 flex items-center gap-3 text-left">
                <span className={`icon-3d ${d.tone} w-9 h-9`}><d.icon size={16} /></span>
                <span className="min-w-0"><span className="block text-sm font-medium">{d.label}</span><span className="block text-[11px] text-muted truncate">{d.email}</span></span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
