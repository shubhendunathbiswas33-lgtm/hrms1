"use client";
import { useState } from "react";
import { ArrowRight, Briefcase, CalendarCheck, Crown, Eye, EyeOff, Lock, Mail, ShieldCheck, TrendingUp, User, Users, Wallet } from "lucide-react";
import { useAuth } from "@/components/Providers";
import { ThemeSwitch } from "@/components/Topbar";

const DEMO = [
  { label: "CEO / Boss", email: "ceo@hrms.com", pw: "ceo123", icon: Crown, tone: "rose" },
  { label: "Company (HR)", email: "admin@hrms.com", pw: "admin123", icon: ShieldCheck, tone: "" },
  { label: "Employee", email: "arman@company.com", pw: "emp123", icon: User, tone: "emerald" },
  { label: "Client", email: "client@hrms.com", pw: "client123", icon: Briefcase, tone: "amber" },
];

const BARS = [42, 68, 55, 80, 62, 92, 74];

// Animated illustration: a floating dashboard with growing bars, a drawing donut and orbiting team avatars
function HeroArt() {
  return (
    <div className="lg-art" aria-hidden>
      <div className="lg-orbit">
        {["#6366f1", "#10b981", "#f59e0b", "#f43f5e", "#0ea5e9"].map((c, i) => (
          <span key={c} className="lg-avatar" style={{ background: c, ["--i" as string]: i }}>{"ARSNT"[i]}</span>
        ))}
      </div>

      <div className="lg-main card-3d">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-muted">Monthly attendance</p>
            <p className="text-2xl font-bold">94.2%</p>
          </div>
          <span className="lg-chip"><TrendingUp size={13} /> +4.1%</span>
        </div>
        <div className="lg-bars">
          {BARS.map((h, i) => <span key={i} style={{ ["--h" as string]: `${h}%`, ["--d" as string]: `${i * 0.12}s` }} />)}
        </div>
        <div className="flex justify-between text-[10px] text-muted mt-2">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => <span key={d}>{d}</span>)}</div>
      </div>

      <div className="lg-float lg-f1 card-3d">
        <span className="icon-3d w-9 h-9"><Wallet size={16} /></span>
        <div><p className="text-[11px] text-muted">Payroll paid</p><p className="font-bold">BDT 6.4L</p></div>
      </div>

      <div className="lg-float lg-f2 card-3d">
        <svg viewBox="0 0 42 42" className="w-12 h-12 -rotate-90">
          <circle cx="21" cy="21" r="15.9" fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="5" />
          <circle cx="21" cy="21" r="15.9" fill="none" stroke="#10b981" strokeWidth="5" strokeLinecap="round" className="lg-donut" />
        </svg>
        <div><p className="text-[11px] text-muted">On time</p><p className="font-bold">78%</p></div>
      </div>

      <div className="lg-float lg-f3 card-3d">
        <span className="icon-3d amber w-9 h-9"><CalendarCheck size={16} /></span>
        <div><p className="text-[11px] text-muted">Leave requests</p><p className="font-bold">3 pending</p></div>
      </div>
    </div>
  );
}

// Animated illustration shown above the login form: an ID card with a waving person, a check badge and sparkles
function LoginArt() {
  return (
    <svg viewBox="0 0 320 150" className="w-full h-36 mb-2" aria-hidden>
      <defs>
        <linearGradient id="lgCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#818cf8" /><stop offset="1" stopColor="#4f46e5" /></linearGradient>
        <linearGradient id="lgSkin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fcd9b8" /><stop offset="1" stopColor="#f2b98b" /></linearGradient>
        <filter id="lgShadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#4f46e5" floodOpacity=".35" /></filter>
      </defs>
      <ellipse cx="160" cy="138" rx="90" ry="7" fill="#4f46e5" opacity=".12" className="lg-shadow-pulse" />
      <g className="lg-bob">
        <rect x="80" y="18" width="160" height="104" rx="18" fill="url(#lgCard)" filter="url(#lgShadow)" />
        <rect x="80" y="18" width="160" height="26" rx="18" fill="#fff" opacity=".12" />
        <circle cx="122" cy="70" r="22" fill="#fff" opacity=".18" />
        <circle cx="122" cy="64" r="9" fill="url(#lgSkin)" />
        <path d="M106 86c2-10 9-14 16-14s14 4 16 14z" fill="#fff" />
        <g className="lg-wave"><path d="M138 80l9-14" stroke="url(#lgSkin)" strokeWidth="5" strokeLinecap="round" /><circle cx="148" cy="64" r="4" fill="url(#lgSkin)" /></g>
        <rect x="160" y="56" width="60" height="8" rx="4" fill="#fff" opacity=".9" />
        <rect x="160" y="72" width="44" height="6" rx="3" fill="#fff" opacity=".5" />
        <rect x="160" y="86" width="52" height="6" rx="3" fill="#fff" opacity=".5" />
        <rect x="100" y="100" width="120" height="6" rx="3" fill="#fff" opacity=".2" />
        <g className="lg-pop"><circle cx="234" cy="26" r="15" fill="#10b981" stroke="#fff" strokeWidth="3" /><path d="M227 26l5 5 9-10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="lg-check" /></g>
      </g>
      <g fill="#f59e0b"><path className="lg-twinkle" d="M50 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></g>
      <g fill="#6366f1"><path className="lg-twinkle t2" d="M272 92l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" /></g>
      <circle cx="62" cy="104" r="4" fill="#f43f5e" className="lg-twinkle t3" />
      <circle cx="270" cy="40" r="3" fill="#0ea5e9" className="lg-twinkle" />
    </svg>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await login(email, password); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <style>{CSS}</style>
      {/* Animated background */}
      <div className="lg-bg" aria-hidden>
        <span className="lg-blob b1" /><span className="lg-blob b2" /><span className="lg-blob b3" />
        <div className="lg-grid" />
      </div>

      <div className="relative min-h-screen grid lg:grid-cols-[1.15fr_1fr]">
        {/* Left: brand + illustration */}
        <div className="hidden lg:flex flex-col justify-between p-12">
          <div className="flex items-center gap-3"><span className="icon-3d w-11 h-11 text-xl font-black">H</span><span className="text-2xl font-bold">HR<span className="text-brand2">MS</span></span></div>
          <HeroArt />
          <div className="lg-rise">
            <h2 className="text-4xl xl:text-5xl font-bold leading-tight">Manage your people,<br /><span className="lg-gradient-text">all in one place.</span></h2>
            <p className="text-muted mt-4 max-w-lg">Employees, attendance, leave, payroll and hiring, with separate access for CEO, HR, employees and clients.</p>
            <div className="flex gap-8 mt-6">
              {[{ i: Users, v: "All teams", t: "one workspace" }, { i: ShieldCheck, v: "Role based", t: "secure access" }, { i: TrendingUp, v: "Live", t: "reports & charts" }].map(s => (
                <div key={s.v} className="flex items-center gap-2"><s.i size={18} className="text-brand2" /><div><p className="text-sm font-semibold leading-none">{s.v}</p><p className="text-[11px] text-muted">{s.t}</p></div></div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: form */}
        <div className="flex items-center justify-center p-6">
          <div className="w-full max-w-md lg-rise">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2 lg:invisible"><span className="icon-3d w-9 h-9 font-black">H</span><span className="text-xl font-bold">HR<span className="text-brand2">MS</span></span></div>
              <ThemeSwitch />
            </div>

            <LoginArt />
            <form onSubmit={submit} className="lg-glass p-8 space-y-5">
              <div>
                <h1 className="text-3xl font-bold">Welcome back</h1>
                <p className="text-sm text-muted mt-1">Sign in to continue to your dashboard</p>
              </div>
              <label className="block">
                <span className="text-sm font-medium">Email</span>
                <div className="relative mt-1.5"><Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input required type="email" autoComplete="email" className="input pl-9 !py-2.5" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" /></div>
              </label>
              <label className="block">
                <span className="text-sm font-medium">Password</span>
                <div className="relative mt-1.5"><Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input required type={show ? "text" : "password"} autoComplete="current-password" className="input pl-9 pr-10 !py-2.5" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
                  <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-current" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                </div>
              </label>
              {error && <p className="text-sm text-rose-500 bg-rose-500/10 rounded-lg px-3 py-2">{error}</p>}
              <button disabled={busy} className="btn lg-btn w-full !py-3 flex items-center justify-center gap-2">
                {busy ? <><span className="lg-spin" /> Signing in…</> : <>Sign in <ArrowRight size={16} /></>}
              </button>
            </form>

            <div className="flex items-center gap-3 mt-7 mb-3 text-xs text-muted"><span className="flex-1 h-px bg-current opacity-20" />Demo accounts (after <code>npm run seed</code>)<span className="flex-1 h-px bg-current opacity-20" /></div>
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
    </div>
  );
}

const CSS = `
.lg-bg{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.lg-blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.45;animation:lgBlob 18s ease-in-out infinite}
.lg-blob.b1{width:460px;height:460px;background:#6366f1;top:-120px;left:-80px}
.lg-blob.b2{width:380px;height:380px;background:#10b981;bottom:-120px;left:30%;animation-delay:-6s;opacity:.3}
.lg-blob.b3{width:420px;height:420px;background:#f43f5e;top:20%;right:-140px;animation-delay:-12s;opacity:.25}
.lg-grid{position:absolute;inset:0;background-image:linear-gradient(currentColor 1px,transparent 1px),linear-gradient(90deg,currentColor 1px,transparent 1px);background-size:44px 44px;opacity:.04;mask-image:radial-gradient(ellipse at 30% 40%,#000 30%,transparent 75%)}
@keyframes lgBlob{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(60px,40px) scale(1.1)}66%{transform:translate(-40px,60px) scale(.95)}}

.lg-art{position:relative;height:400px;max-width:560px;width:100%;margin:0 auto;perspective:1200px}
.lg-main{position:absolute;left:60px;top:60px;width:340px;padding:22px;transform:rotateX(10deg) rotateY(-14deg);animation:lgFloat 7s ease-in-out infinite}
.lg-bars{height:120px;display:flex;align-items:flex-end;gap:10px}
.lg-bars span{flex:1;height:var(--h);border-radius:8px 8px 3px 3px;background:linear-gradient(180deg,#818cf8,#4f46e5);box-shadow:0 6px 14px -4px rgba(79,70,229,.6),inset 0 1px 0 rgba(255,255,255,.4);transform-origin:bottom;animation:lgGrow 1.1s cubic-bezier(.2,.8,.2,1) var(--d) both, lgPulse 4s ease-in-out calc(var(--d) + 1.2s) infinite}
.lg-bars span:nth-child(6){background:linear-gradient(180deg,#34d399,#059669);box-shadow:0 6px 14px -4px rgba(5,150,105,.6),inset 0 1px 0 rgba(255,255,255,.4)}
@keyframes lgGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes lgPulse{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.86)}}
.lg-chip{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:600;color:#059669;background:rgba(16,185,129,.12);padding:4px 8px;border-radius:999px}

.lg-float{position:absolute;display:flex;align-items:center;gap:10px;padding:12px 16px;animation:lgFloat 6s ease-in-out infinite}
.lg-f1{left:330px;top:10px;animation-delay:-1s}
.lg-f2{left:0;top:270px;animation-delay:-3s}
.lg-f3{left:300px;top:300px;animation-delay:-4.5s}
@keyframes lgFloat{0%,100%{translate:0 0}50%{translate:0 -14px}}
.lg-donut{stroke-dasharray:0 100;animation:lgDonut 1.6s ease-out .4s forwards}
@keyframes lgDonut{to{stroke-dasharray:78 100}}

.lg-orbit{position:absolute;left:230px;top:160px;width:0;height:0}
.lg-avatar{position:absolute;width:34px;height:34px;margin:-17px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:13px;border:3px solid rgba(255,255,255,.85);box-shadow:0 8px 18px -6px rgba(0,0,0,.4);animation:lgOrbit 22s linear infinite;animation-delay:calc(var(--i) * -4.4s)}
@keyframes lgOrbit{from{transform:rotate(0) translateX(250px) rotate(0)}to{transform:rotate(360deg) translateX(250px) rotate(-360deg)}}

.lg-glass{border-radius:22px;background:color-mix(in srgb,var(--panel) 80%,transparent);backdrop-filter:blur(18px);border:1px solid var(--line);box-shadow:0 30px 60px -20px rgba(30,27,75,.35),0 2px 0 rgba(255,255,255,.5) inset}
.lg-gradient-text{background:linear-gradient(90deg,#6366f1,#10b981,#6366f1);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:lgShine 6s linear infinite}
@keyframes lgShine{to{background-position:200% center}}
.lg-btn{background:linear-gradient(90deg,#6366f1,#4f46e5);transition:transform .15s,box-shadow .15s}
.lg-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 12px 24px -8px rgba(79,70,229,.7)}
.lg-spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;animation:lgSpin .7s linear infinite}
@keyframes lgSpin{to{transform:rotate(360deg)}}
.lg-rise{animation:lgRise .7s cubic-bezier(.2,.8,.2,1) both}
@keyframes lgRise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.lg-bob{animation:lgFloat 5s ease-in-out infinite}
.lg-shadow-pulse{transform-origin:160px 138px;animation:lgShadow 5s ease-in-out infinite}
@keyframes lgShadow{0%,100%{transform:scaleX(1);opacity:.12}50%{transform:scaleX(.85);opacity:.07}}
.lg-wave{transform-origin:138px 80px;animation:lgWave 1.6s ease-in-out infinite}
@keyframes lgWave{0%,100%{transform:rotate(0)}25%{transform:rotate(-18deg)}75%{transform:rotate(12deg)}}
.lg-pop{transform-origin:234px 26px;animation:lgPop .6s cubic-bezier(.3,1.6,.5,1) .5s both}
@keyframes lgPop{from{transform:scale(0)}to{transform:scale(1)}}
.lg-check{stroke-dasharray:24;stroke-dashoffset:24;animation:lgDraw .5s ease-out 1s forwards}
@keyframes lgDraw{to{stroke-dashoffset:0}}
.lg-twinkle{transform-box:fill-box;transform-origin:center;animation:lgTwinkle 2.4s ease-in-out infinite}
.lg-twinkle.t2{animation-delay:-.8s}.lg-twinkle.t3{animation-delay:-1.6s}
@keyframes lgTwinkle{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.3;transform:scale(.6)}}
@media (prefers-reduced-motion:reduce){.lg-bg *,.lg-art *,svg *,.lg-rise,.lg-gradient-text{animation:none!important}}
`;
