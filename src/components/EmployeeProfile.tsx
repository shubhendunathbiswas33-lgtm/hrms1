"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft, Building2, CalendarDays, CalendarOff, Clock, KeyRound, Landmark, LogIn, LogOut, Mail, MapPin, Pencil, Phone, ShieldAlert, Star, UserCheck, Wallet,
} from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import type { Attendance, Overview } from "@/lib/types";
import { useAuth } from "./Providers";
import { Avatar, Badge, Card, Field, Loader, Modal, StatCard, fmtDate, fmtTime, money, statusTone, todayISO } from "./ui";
import { Bar3D, DonutChart, monthLabel } from "./Charts";
import EmployeeForm, { PhotoPicker, toForm } from "./EmployeeForm";

const hoursOf = (a: Attendance) => a.checkIn && a.checkOut ? Math.round(((+new Date(a.checkOut) - +new Date(a.checkIn)) / 36e5) * 10) / 10 : 0;
const QUOTA: Record<string, number> = { Casual: 10, Sick: 14, Annual: 20 };

function Info({ icon: I, label, value }: { icon: typeof Mail; label: string; value?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <span className="icon-3d sky w-8 h-8"><I size={14} /></span>
      <div className="min-w-0"><p className="text-[11px] text-muted uppercase tracking-wide">{label}</p><p className="text-sm break-words">{value || "—"}</p></div>
    </div>
  );
}

/** Full employee profile with photo, contact, bank, salary and 3D charts. id="me" = logged-in employee. */
export default function EmployeeProfile({ id, dashboard }: { id: string; dashboard?: boolean }) {
  const { user, refresh } = useAuth();
  const { data, error, reload } = useApi<Overview>(`/employees/${id}/overview`);
  const [edit, setEdit] = useState(false);
  const [self, setSelf] = useState<null | { phone?: string; address?: string; photo?: string; emergencyContact?: Overview["employee"]["emergencyContact"] }>(null);
  const [pw, setPw] = useState<null | { current: string; next: string }>(null);
  const isMe = id === "me";
  const staff = user?.role === "ceo" || user?.role === "admin";

  return (
    <Loader error={error} ready={!!data}>
      {data && (() => {
        const e = data.employee;
        const today = data.attendance.find(a => a.date === todayISO());
        const month = todayISO().slice(0, 7);
        const thisMonth = data.attendance.filter(a => a.date.startsWith(month));
        const count = (s: string) => thisMonth.filter(a => a.status === s).length;
        const hours = thisMonth.reduce((s, a) => s + hoursOf(a), 0);
        const lastPay = data.payroll.at(-1);
        const usedLeave = (t: string) => data.leaves.filter(l => l.type === t && l.status === "Approved").reduce((s, l) => s + l.days, 0);
        const avgRating = data.ratings.length ? data.ratings.reduce((s, r) => s + r.score, 0) / data.ratings.length : 0;

        return <>
          {!isMe && <Link href="/employee" className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg mb-4"><ArrowLeft size={16} />Back to employees</Link>}
          {dashboard && <h1 className="text-2xl md:text-3xl font-bold mb-6">My Dashboard</h1>}

          {/* Header */}
          <div className="card p-6 mb-6 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-brand via-violet-500 to-sky-500 opacity-80" />
            <div className="relative flex flex-wrap items-end gap-5 pt-10">
              <div className="rounded-full p-1 bg-panel shadow-2xl" style={{ transform: "perspective(500px) rotateX(6deg)" }}><Avatar name={e.name} photo={e.photo} size={110} /></div>
              <div className="flex-1 min-w-48">
                <div className="flex items-center gap-2 flex-wrap"><h2 className="text-2xl font-bold">{e.name}</h2><Badge tone={statusTone(e.status)}>{e.status}</Badge></div>
                <p className="text-muted">{e.role} · {e.dept} · <span className="font-mono">{e.empId}</span></p>
              </div>
              <div className="flex gap-2 flex-wrap">
                {isMe && <>
                  <button className="btn flex items-center gap-2" disabled={!!today} onClick={() => act(api("/attendance/check-in", "POST", {}), reload)}><LogIn size={16} />Check in</button>
                  <button className="btn-ghost flex items-center gap-2" disabled={!today?.checkIn || !!today?.checkOut} onClick={() => act(api("/attendance/check-out", "POST", {}), reload)}><LogOut size={16} />Check out</button>
                  <button className="btn-ghost flex items-center gap-2" onClick={() => setSelf({ phone: e.phone, address: e.address, photo: e.photo, emergencyContact: { name: "", relation: "", phone: "", ...e.emergencyContact } })}><Pencil size={14} />Edit my details</button>
                  <button className="btn-ghost flex items-center gap-2" onClick={() => setPw({ current: "", next: "" })}><KeyRound size={14} />Password</button>
                </>}
                {staff && !isMe && <button className="btn flex items-center gap-2" onClick={() => setEdit(true)}><Pencil size={14} />Edit</button>}
              </div>
            </div>
            {isMe && <p className="relative text-xs text-muted mt-4">Today: {today ? <>In {fmtTime(today.checkIn)} · Out {fmtTime(today.checkOut)} · <Badge tone={statusTone(today.status)}>{today.status}</Badge></> : "not checked in yet"}</p>}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
            <StatCard label="Monthly salary" value={money(e.salary)} icon={Wallet} hint={lastPay ? `Last net: ${money(lastPay.net)} (${lastPay.month})` : undefined} />
            <StatCard label="Present this month" value={count("Present") + count("Late")} icon={UserCheck} tone="emerald" hint={`${count("Late")} late · ${count("Absent")} absent`} />
            <StatCard label="Hours this month" value={Math.round(hours)} icon={Clock} tone="sky" />
            <StatCard label="Rating" value={avgRating ? avgRating.toFixed(1) + " ★" : "—"} icon={Star} tone="amber" hint={`${data.ratings.length} reviews`} />
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-6">
            <Card title="Contact Details">
              <Info icon={Mail} label="Email" value={e.email} />
              <Info icon={Phone} label="Phone" value={e.phone} />
              <Info icon={MapPin} label="Address" value={e.address} />
              <Info icon={ShieldAlert} label="Emergency contact" value={e.emergencyContact?.name ? `${e.emergencyContact.name} (${e.emergencyContact.relation || "—"}) · ${e.emergencyContact.phone || ""}` : ""} />
              <Info icon={CalendarDays} label="Date of birth · Gender" value={`${fmtDate(e.dob)} · ${e.gender || "—"}`} />
              <Info icon={Building2} label="Joined" value={fmtDate(e.joined)} />
              {data.account && <p className="text-xs text-muted mt-2">Login: {data.account.email} · <Badge tone={statusTone(data.account.role)}>{data.account.role}</Badge></p>}
            </Card>
            <Card title="Bank Account">
              <div className="rounded-2xl p-5 text-white relative overflow-hidden" style={{ background: "linear-gradient(135deg,#4338ca,#7c3aed 60%,#0ea5e9)", boxShadow: "0 20px 40px -18px #4f46e5, 0 1px 0 #ffffff40 inset", transform: "perspective(700px) rotateX(6deg)" }}>
                <div className="absolute -right-8 -bottom-10 w-40 h-40 rounded-full bg-white/10" />
                <Landmark className="mb-6 opacity-90" />
                <p className="font-mono text-lg tracking-widest">{e.bank?.account ? e.bank.account.replace(/(.{4})/g, "$1 ").trim() : "No account"}</p>
                <div className="flex justify-between mt-4 text-sm"><span>{e.name}</span><span className="opacity-80">{e.bank?.name}</span></div>
                <p className="text-xs opacity-70 mt-1">Branch: {e.bank?.branch || "—"}</p>
              </div>
              <div className="mt-5 space-y-2 text-sm">
                <p className="text-xs text-muted tracking-widest">SALARY BREAKUP</p>
                {lastPay ? <>
                  {Object.entries(lastPay.earnings).map(([k, v]) => <div key={k} className="flex justify-between"><span className="text-muted">{k.replace(/([A-Z])/g, " $1")}</span><span>{money(v)}</span></div>)}
                  {Object.entries(lastPay.deductions).map(([k, v]) => <div key={k} className="flex justify-between text-rose-500"><span>{k.replace(/([A-Z])/g, " $1")}</span><span>-{money(v)}</span></div>)}
                  <div className="flex justify-between font-semibold border-t border-line pt-2"><span>Net</span><span>{money(lastPay.net)}</span></div>
                </> : <p className="text-muted">No payroll yet</p>}
              </div>
            </Card>
            <Card title="Attendance Summary" action={<span className="text-xs text-muted">{month}</span>}>
              <DonutChart data={[{ name: "Present", value: count("Present") }, { name: "Late", value: count("Late") }, { name: "Absent", value: count("Absent") }, { name: "On Leave", value: count("On Leave") }].filter(x => x.value)} height={240} />
              <p className="text-xs text-muted tracking-widest mt-2 mb-2">LEAVE BALANCE</p>
              {Object.entries(QUOTA).map(([t, q]) => (
                <div key={t} className="mb-2">
                  <div className="flex justify-between text-xs"><span>{t}</span><span className="text-muted">{q - usedLeave(t)}/{q} left</span></div>
                  <div className="h-2 bg-panel2 rounded-full mt-1 shadow-inner"><div className="h-2 rounded-full bg-gradient-to-r from-brand2 to-sky-400" style={{ width: `${Math.min(100, usedLeave(t) / q * 100)}%` }} /></div>
                </div>
              ))}
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            <Card title="Daily Working Hours" action={<span className="text-xs text-muted">Last 45 days</span>}>
              <Bar3D data={data.attendance.slice(-20).map(a => ({ day: a.date.slice(8) + "/" + a.date.slice(5, 7), Hours: hoursOf(a) }))} x="day" bars={[{ key: "Hours", color: "#06b6d4" }]} />
            </Card>
            <Card title="Salary History" action={<span className="text-xs text-muted">Net pay per month</span>}>
              <Bar3D data={data.payroll.slice(-12).map(p => ({ m: monthLabel(p.month), Net: p.net }))} x="m" bars={[{ key: "Net", color: "#6366f1" }]} money />
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card title="Leave History" action={isMe ? <Link href="/leave" className="text-xs text-brand2">Apply for leave</Link> : undefined}>
              <div className="space-y-2">
                {data.leaves.slice(0, 6).map(l => (
                  <div key={l._id} className="flex items-center gap-3 bg-panel2 rounded-xl p-3">
                    <span className="icon-3d amber w-8 h-8"><CalendarOff size={14} /></span>
                    <div className="flex-1"><p className="text-sm">{l.type} · {l.days} day(s)</p><p className="text-xs text-muted">{fmtDate(l.from)} - {fmtDate(l.to)}</p></div>
                    <Badge tone={statusTone(l.status)}>{l.status}</Badge>
                  </div>
                ))}
                {!data.leaves.length && <p className="text-sm text-muted">No leave taken</p>}
              </div>
            </Card>
            <Card title="Ratings & Feedback">
              <div className="space-y-2">
                {data.ratings.slice(0, 5).map(r => (
                  <div key={r._id} className="bg-panel2 rounded-xl p-3">
                    <div className="flex justify-between text-sm"><span>{r.reviewer} · {r.period}</span><span className="text-amber-500">{"★".repeat(Math.round(r.score))}<span className="text-muted"> {r.score.toFixed(1)}</span></span></div>
                    <p className="text-xs text-muted mt-1">{r.comment}</p>
                  </div>
                ))}
                {!data.ratings.length && <p className="text-sm text-muted">No reviews yet</p>}
              </div>
            </Card>
          </div>

          {edit && <EmployeeForm initial={toForm(e)} onClose={() => setEdit(false)} onSaved={() => { setEdit(false); reload(); }} />}

          {self && (
            <Modal title="Edit my details" onClose={() => setSelf(null)}>
              <form className="space-y-3" onSubmit={ev => { ev.preventDefault(); act(api("/me/profile", "PUT", self), () => { setSelf(null); reload(); refresh(); }); }}>
                <PhotoPicker name={e.name} photo={self.photo} onChange={p => setSelf({ ...self, photo: p })} />
                <Field label="Phone"><input className="input" value={self.phone ?? ""} onChange={x => setSelf({ ...self, phone: x.target.value })} /></Field>
                <Field label="Address"><input className="input" value={self.address ?? ""} onChange={x => setSelf({ ...self, address: x.target.value })} /></Field>
                <div className="grid grid-cols-3 gap-2">
                  <Field label="Emergency"><input className="input" value={self.emergencyContact?.name ?? ""} onChange={x => setSelf({ ...self, emergencyContact: { ...self.emergencyContact, name: x.target.value } })} /></Field>
                  <Field label="Relation"><input className="input" value={self.emergencyContact?.relation ?? ""} onChange={x => setSelf({ ...self, emergencyContact: { ...self.emergencyContact, relation: x.target.value } })} /></Field>
                  <Field label="Phone"><input className="input" value={self.emergencyContact?.phone ?? ""} onChange={x => setSelf({ ...self, emergencyContact: { ...self.emergencyContact, phone: x.target.value } })} /></Field>
                </div>
                <p className="text-xs text-muted">Salary, bank and job details can only be changed by HR.</p>
                <button className="btn w-full">Save</button>
              </form>
            </Modal>
          )}

          {pw && (
            <Modal title="Change password" onClose={() => setPw(null)}>
              <form className="space-y-3" onSubmit={ev => { ev.preventDefault(); act(api("/auth/password", "PUT", pw), () => { setPw(null); alert("Password changed"); }); }}>
                <Field label="Current password"><input required type="password" className="input" value={pw.current} onChange={x => setPw({ ...pw, current: x.target.value })} /></Field>
                <Field label="New password (min 6)"><input required minLength={6} type="password" className="input" value={pw.next} onChange={x => setPw({ ...pw, next: x.target.value })} /></Field>
                <button className="btn w-full">Change</button>
              </form>
            </Modal>
          )}
        </>;
      })()}
    </Loader>
  );
}
