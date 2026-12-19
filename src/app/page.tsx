"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Briefcase, Cake, CalendarOff, ChevronRight, Clock, Gift, Megaphone, Settings, ShieldCheck, UserCheck, UserMinus, Users, UserX, Wallet,
} from "lucide-react";
import { useApi } from "@/lib/api";
import type { Dashboard, EmpStat } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { Avatar, Badge, Card, Loader, fmtDate, money, thisMonth } from "@/components/ui";
import { Bar3D, DonutChart, PayrollChart } from "@/components/Charts";
import EventsPanel from "@/components/EventsPanel";
import EmployeeProfile from "@/components/EmployeeProfile";

export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === "employee") return <EmployeeProfile id="me" dashboard />;
  return <CompanyDashboard client={user.role === "client"} name={user.name} ceo={user.role === "ceo"} />;
}

/** Coloured quick-link tile (top row). */
function Tile({ href, icon: I, tone, title, sub, children }: { href: string; icon: typeof Users; tone: string; title: React.ReactNode; sub: string; children?: React.ReactNode }) {
  return (
    <Link href={href} className="card-3d p-4 flex items-center gap-4">
      <span className={`icon-3d ${tone} w-12 h-12`}><I size={22} /></span>
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="text-xs text-muted">{sub}</p>
        {children}
      </div>
    </Link>
  );
}

/** "Employee Present Today" style card with a progress bar. */
function Progress({ label, value, total, color, icon: I, caption }: { label: string; value: number; total: number; color: string; icon: typeof Users; caption: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="card-3d p-5">
      <div className="flex items-start justify-between">
        <div><p className="text-sm font-medium">{label}</p><p className="text-xs text-muted mt-0.5">{caption}</p></div>
        <div className="flex items-center gap-2"><I size={16} className="text-muted" /><span className="text-2xl font-bold">{value}</span></div>
      </div>
      <div className="h-2.5 bg-panel2 rounded-full mt-4 shadow-inner overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}aa, ${color})`, boxShadow: `0 0 10px ${color}88` }} />
      </div>
      <div className="flex justify-between text-xs text-muted mt-2"><span>{caption.split(" ")[0]} status</span><span>{pct}%</span></div>
    </div>
  );
}

/** Figure in the totals strip. */
function Total({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="px-5 py-3 border-line md:border-l first:border-l-0">
      <p className="text-[11px] font-semibold tracking-wide" style={{ color }}>{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}

function CompanyDashboard({ client, name, ceo }: { client: boolean; name: string; ceo: boolean }) {
  const { data: d, error } = useApi<Dashboard>("/dashboard");
  const [month, setMonth] = useState(thisMonth());
  const { data: stats } = useApi<EmpStat[]>(client ? null : `/employee-stats?month=${month}`);
  const short = (n: string) => n.split(" ")[0];
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <Loader error={error} ready={!!d}>
      {d && <div className="space-y-6">
        {/* Welcome */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Welcome back, {name.split(" (")[0]}!</h1>
          <p className="text-sm text-muted">Today is {today}</p>
        </div>

        {/* Quick tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <Tile href={client ? "/report" : "/employee"} icon={Users} tone="" title={<>{d.totalEmployees} Employees</>} sub={`${d.byDept.length} departments`}>
            <div className="flex gap-1 mt-1"><Badge tone="green">Active {d.totalEmployees - d.onLeave}</Badge><Badge tone="blue">Leave {d.onLeave}</Badge></div>
          </Tile>
          {client
            ? <Tile href="/recruitment" icon={Briefcase} tone="emerald" title="Recruitment" sub={`${d.recruitment.reduce((s, r) => s + r.count, 0)} candidates`} />
            : <Tile href="/users" icon={ShieldCheck} tone="emerald" title="Roles" sub={`${Object.values(d.users ?? {}).reduce((a, b) => a + b, 0)} login accounts`} />}
          {client
            ? <Tile href="/notice-board" icon={Megaphone} tone="rose" title="Notices" sub={`${d.notices.length} recent`} />
            : <Tile href="/leave" icon={CalendarOff} tone="rose" title="Leave" sub={`${d.pendingCount} pending applications`} />}
          {ceo
            ? <Tile href="/settings" icon={Settings} tone="amber" title="HR Settings" sub="Configuration" />
            : <Tile href="/notice-board" icon={Gift} tone="amber" title={`${d.holidays} Holidays`} sub="This year" />}
        </div>

        {/* Today */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          <Progress label="Employee Absent Today" caption="Absent" value={d.today.absent} total={d.totalEmployees} color="#f43f5e" icon={UserX} />
          <Progress label="Employee Present Today" caption="Present" value={d.today.present} total={d.totalEmployees} color="#10b981" icon={UserCheck} />
          <Progress label="Late Today" caption="Late arrivals" value={d.today.late} total={d.totalEmployees} color="#f59e0b" icon={Clock} />
          <Progress label="On Leave" caption="Leave today" value={Math.max(d.today.onLeave, d.onLeave)} total={d.totalEmployees} color="#06b6d4" icon={UserMinus} />
        </div>

        {/* Department & designation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Employees Department"><DonutChart data={d.byDept.map(x => ({ name: `${x._id ?? "Other"} (${x.count})`, value: x.count }))} /></Card>
          <Card title="Employees Designation"><DonutChart pie data={d.byDesignation.map(x => ({ name: `${x._id ?? "Other"} (${x.count})`, value: x.count }))} /></Card>
        </div>

        {!client && d.salary && <>
          {/* Totals strip */}
          <div className="card">
            <p className="text-xs text-muted px-5 pt-4">Total paid salaries, pending payroll and expenses — {new Date().getFullYear()}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 py-2">
              <Total label="TOTAL SALARIES PAID" value={money(d.salary.paid)} color="#10b981" />
              <Total label="UNPAID SALARY" value={money(d.salary.unpaid)} color="#f43f5e" />
              <Total label="MONTHLY PAYROLL" value={money(stats?.reduce((s, e) => s + e.salary, 0))} color="#6366f1" />
              <Total label="PAYSLIPS ISSUED" value={String(d.salary.paidCount + d.salary.unpaidCount)} color="#f59e0b" />
            </div>
          </div>

          {/* Performance & payroll */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Employee Performance" action={<Link href="/ratings" className="text-xs text-brand2">Ratings</Link>}>
              <Bar3D data={(d.performance ?? []).map(p => ({ name: short(p.name), Rating: p.avg }))} x="name" bars={[{ key: "Rating", color: "#f59e0b", label: "Average rating (out of 5)" }]} />
            </Card>
            <Card title="Payroll" action={<span className="text-xs text-muted">Net paid per month (BDT)</span>}>
              <PayrollChart data={(d.payrollByMonth ?? []).slice(-12)} height={300} />
            </Card>
          </div>

          {/* Per-employee */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Attendance by Employee" action={<input type="month" className="input !w-40 !py-1" value={month} onChange={e => setMonth(e.target.value)} />}>
              <Bar3D data={(stats ?? []).map(e => ({ name: short(e.name), Present: e.present, Late: e.late, Absent: e.absent }))} x="name" stacked
                bars={[{ key: "Present", color: "#10b981" }, { key: "Late", color: "#f59e0b" }, { key: "Absent", color: "#f43f5e" }]} />
            </Card>
            <Card title="Salary by Employee" action={<Link href="/salary" className="text-xs text-brand2">Salary</Link>}>
              <Bar3D data={(stats ?? []).map(e => ({ name: short(e.name), Salary: e.salary }))} x="name" bars={[{ key: "Salary", color: "#6366f1" }]} money />
            </Card>
          </div>
        </>}

        {client && (
          <Card title="Recruitment Pipeline">
            <Bar3D data={d.recruitment.map(r => ({ stage: r._id, Candidates: r.count }))} x="stage" bars={[{ key: "Candidates", color: "#8b5cf6" }]} height={260} />
          </Card>
        )}

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <EventsPanel canEdit={!client} />
          {client ? (
            <Card title="Notice Board" className="lg:col-span-2">
              <div className="space-y-3">{d.notices.map(n => (
                <div key={n._id} className="bg-panel2 rounded-xl p-3"><p className="text-sm font-medium">{n.title}</p><p className="text-xs text-muted">{n.body}</p></div>
              ))}</div>
            </Card>
          ) : <>
            <Card title="Leave Requests" action={<Link href="/leave" className="btn-ghost text-brand2">View</Link>}>
              <div className="space-y-3">
                {d.pendingLeaves?.map(l => (
                  <Link href="/leave" key={l._id} className="flex items-center gap-3 bg-panel2 rounded-xl p-3 hover:ring-1 ring-brand2 transition">
                    <Avatar name={l.employee?.name} photo={l.employee?.photo} />
                    <div className="flex-1 min-w-0"><p className="text-sm">{l.employee?.name ?? "Deleted"}</p><p className="text-xs text-muted">{fmtDate(l.from)} - {fmtDate(l.to)}</p></div>
                    <ChevronRight size={16} className="text-muted" />
                  </Link>
                ))}
                {!d.pendingLeaves?.length && <p className="text-sm text-muted">No pending requests</p>}
              </div>
            </Card>
            <Card title="Upcoming Birthday" action={<Cake size={16} className="text-muted" />}>
              <div className="space-y-3">
                {d.birthdays?.map(b => (
                  <div key={b._id} className="flex items-center gap-3 bg-panel2 rounded-xl p-3">
                    <Avatar name={b.name} photo={b.photo} size={38} />
                    <div className="flex-1 min-w-0"><p className="text-sm font-medium">{b.name}</p><p className="text-xs text-muted">{b.role}</p></div>
                    <span className="text-xs text-muted">{b.inDays === 0 ? "Today" : fmtDate(b.date).slice(0, -5)}</span>
                  </div>
                ))}
                {!d.birthdays?.length && <p className="text-sm text-muted">No birthdays in the next 30 days</p>}
              </div>
            </Card>
          </>}
        </div>

        {/* Bottom counters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: Megaphone, tone: "sky", n: d.notices.length, l: "Recent Notices", href: "/notice-board" },
            { icon: Briefcase, tone: "", n: d.recruitment.filter(r => !["Hired", "Rejected"].includes(r._id)).reduce((s, r) => s + r.count, 0), l: "Open Candidates", href: "/recruitment" },
            { icon: Wallet, tone: "emerald", n: d.salary?.unpaidCount ?? d.holidays, l: d.salary ? "Unpaid Payslips" : "Holidays", href: client ? "/report" : "/salary" },
          ].map(c => (
            <Link key={c.l} href={c.href} className="card-3d p-5 flex items-center justify-between">
              <span className={`icon-3d ${c.tone} w-11 h-11`}><c.icon size={20} /></span>
              <div className="text-right"><p className="text-2xl font-bold">{c.n}</p><p className="text-xs text-muted">{c.l}</p></div>
            </Link>
          ))}
        </div>
      </div>}
    </Loader>
  );
}
