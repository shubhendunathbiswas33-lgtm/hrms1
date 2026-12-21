"use client";
import { useState } from "react";
import { ArrowRight, Briefcase, CalendarCheck, Crown, Mail, ShieldCheck, TrendingUp, User, Users, Wallet } from "lucide-react";
import { useAuth } from "@/components/Providers";
import ForgotPassword, { PasswordInput } from "@/components/ForgotPassword";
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

// HRMS-themed picture drawn behind the login form: gradient, office skyline, chart, team and an ID card
function FormBackground() {
  return (
    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="fbBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#312e81" /><stop offset=".55" stopColor="#4338ca" /><stop offset="1" stopColor="#0f766e" /></linearGradient>
        <linearGradient id="fbBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a5b4fc" /><stop offset="1" stopColor="#6366f1" stopOpacity=".3" /></linearGradient>
      </defs>
      <rect width="400" height="520" fill="url(#fbBg)" />
      <g fill="none" stroke="#fff" strokeOpacity=".06">{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M0 ${i * 40}H400M${i * 40} 0V520`} />)}</g>
      <circle cx="340" cy="70" r="90" fill="#818cf8" opacity=".25" className="fb-glow" />
      <circle cx="40" cy="470" r="110" fill="#14b8a6" opacity=".2" className="fb-glow g2" />
      <text x="200" y="300" textAnchor="middle" fontSize="120" fontWeight="900" fill="#fff" opacity=".05" letterSpacing="6">HRMS</text>
      {/* office skyline */}
      <g fill="#1e1b4b" opacity=".55">
        <rect x="0" y="420" width="50" height="100" /><rect x="55" y="380" width="40" height="140" /><rect x="100" y="440" width="60" height="80" />
        <rect x="290" y="390" width="45" height="130" /><rect x="340" y="430" width="60" height="90" /><rect x="240" y="450" width="45" height="70" />
      </g>
      <g fill="#fde68a" opacity=".5">{[[62, 395], [78, 395], [62, 415], [78, 435], [300, 405], [318, 405], [300, 425], [318, 445], [350, 445], [370, 465]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="8" height="8" rx="1" className="fb-win" />)}</g>
      {/* growing chart, top right */}
      <g transform="translate(270 150)" opacity=".75">
        {[30, 48, 38, 62, 76].map((h, i) => <rect key={i} x={i * 18} y={-h} width="12" height={h} rx="3" fill="url(#fbBar)" className="fb-bar" style={{ animationDelay: `${i * 0.12}s` }} />)}
        <polyline points="6,-34 24,-52 42,-42 60,-66 78,-80" fill="none" stroke="#5eead4" strokeWidth="2.5" strokeLinecap="round" className="fb-line" />
      </g>
      {/* team avatars, top left */}
      <g transform="translate(36 60)" className="fb-float">
        {["#f59e0b", "#10b981", "#f43f5e"].map((c, i) => <g key={c} transform={`translate(${i * 24} 0)`}><circle r="15" fill={c} stroke="#fff" strokeWidth="2.5" /><circle cy="-4" r="5" fill="#fff" opacity=".9" /><path d="M-8 8a8 7 0 0 1 16 0z" fill="#fff" opacity=".9" /></g>)}
      </g>
      {/* id card, bottom right */}
      <g transform="translate(300 300) rotate(-10)" className="fb-float f2" opacity=".85">
        <rect width="78" height="52" rx="8" fill="#fff" opacity=".14" stroke="#fff" strokeOpacity=".3" />
        <circle cx="20" cy="24" r="10" fill="#fff" opacity=".5" />
        <rect x="36" y="16" width="32" height="5" rx="2.5" fill="#fff" opacity=".6" /><rect x="36" y="27" width="22" height="4" rx="2" fill="#fff" opacity=".35" />
      </g>
    </svg>
  );
}

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "forgot">("login");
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

            <div className="lg-imgcard">
              <FormBackground />
              <div className="relative p-8 text-white">
              {mode === "forgot" ? (
                <ForgotPassword initialEmail={email} onBack={e => { if (e) setEmail(e); setPassword(""); setError(""); setMode("login"); }} />
              ) : (
              <form onSubmit={submit} className="space-y-5">
              <div className="text-center">
                <span className="lg-logo">H</span>
                <h1 className="text-3xl font-bold mt-3">Welcome back</h1>
                <p className="text-sm text-white/70 mt-1">Sign in to your HRMS account</p>
              </div>
              <label className="block">
                <span className="text-sm font-medium">Email</span>
                <div className="relative mt-1.5"><Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
                  <input required type="email" autoComplete="email" className="lg-in pl-9" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@company.com" /></div>
              </label>
              <label className="block">
                <span className="flex items-center justify-between text-sm font-medium">Password
                  <button type="button" onClick={() => { setError(""); setMode("forgot"); }} className="text-xs font-semibold text-white/80 hover:text-white underline-offset-2 hover:underline">Forgot password?</button>
                </span>
                <PasswordInput value={password} onChange={setPassword} />
              </label>
              {error && <p className="text-sm text-rose-100 bg-rose-500/30 rounded-lg px-3 py-2">{error}</p>}
              <button disabled={busy} className="lg-btn w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
                {busy ? <><span className="lg-spin" /> Signing in…</> : <>Sign in <ArrowRight size={16} /></>}
              </button>
              </form>
              )}
              </div>
            </div>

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
.lg-btn{background:#fff;color:#4338ca;transition:transform .15s,box-shadow .15s}
.lg-btn:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 12px 24px -8px rgba(0,0,0,.5)}
.lg-btn:disabled{opacity:.8}
.lg-spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(67,56,202,.3);border-top-color:#4338ca;animation:lgSpin .7s linear infinite}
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
.lg-imgcard{position:relative;overflow:hidden;border-radius:24px;box-shadow:0 30px 60px -20px rgba(30,27,75,.6),0 0 0 1px rgba(255,255,255,.08) inset}
.lg-in{width:100%;padding:.7rem .9rem;border-radius:12px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);color:#fff;outline:none;backdrop-filter:blur(6px);transition:border-color .15s,background .15s}
.lg-in::placeholder{color:rgba(255,255,255,.55)}
.lg-in:focus{border-color:#a5b4fc;background:rgba(255,255,255,.18);box-shadow:0 0 0 3px rgba(165,180,252,.3)}
.lg-logo{display:inline-grid;place-items:center;width:52px;height:52px;border-radius:16px;font-size:24px;font-weight:900;color:#4338ca;background:#fff;box-shadow:0 10px 24px -8px rgba(0,0,0,.5)}
.fb-glow{animation:fbGlow 8s ease-in-out infinite}.fb-glow.g2{animation-delay:-4s}
@keyframes fbGlow{0%,100%{transform:translate(0,0)}50%{transform:translate(-20px,15px)}}
.fb-bar{transform-box:fill-box;transform-origin:bottom;animation:lgGrow 1s cubic-bezier(.2,.8,.2,1) both}
.fb-line{stroke-dasharray:120;stroke-dashoffset:120;animation:lgDraw2 1.4s ease-out .6s forwards}
@keyframes lgDraw2{to{stroke-dashoffset:0}}
.fb-float{animation:lgFloat 6s ease-in-out infinite}.fb-float.f2{animation-delay:-3s}
.fb-win{animation:fbWin 3s ease-in-out infinite}.fb-win:nth-child(odd){animation-delay:-1.5s}
@keyframes fbWin{0%,100%{opacity:1}50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.lg-bg *,.lg-art *,svg *,.lg-rise,.lg-gradient-text{animation:none!important}}
`;
