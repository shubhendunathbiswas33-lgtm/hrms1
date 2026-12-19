"use client";
import { useEffect, useState } from "react";
import { FileText, Wallet, CheckCircle, Hourglass, RefreshCw } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import { isStaff } from "@/lib/roles";
import type { Payroll } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { PageHeader, StatCard, Badge, Avatar, Card, Loader, Modal, money, statusTone, fmtDate, thisMonth } from "@/components/ui";
import { Bar3D, monthLabel } from "@/components/Charts";

const label = (k: string) => k.replace(/([A-Z])/g, " $1").trim();

function Payslip({ p, onClose }: { p: Payroll; onClose: () => void }) {
  return (
    <Modal title={`Payslip · ${p.month}`} onClose={onClose}>
      <div className="flex items-center gap-3 mb-4"><Avatar name={p.employee?.name} photo={p.employee?.photo} size={44} />
        <div><p className="font-medium">{p.employee?.name}</p><p className="text-xs text-muted">{p.employee?.empId} · <Badge tone={statusTone(p.status)}>{p.status}</Badge> {p.paidAt && `on ${fmtDate(p.paidAt)}`}</p></div></div>
      <p className="text-xs text-muted mb-2">EARNINGS</p>
      {Object.entries(p.earnings).map(([k, v]) => <div key={k} className="flex justify-between text-sm py-1"><span>{label(k)}</span><span>{money(v)}</span></div>)}
      <p className="text-xs text-muted mt-4 mb-2">DEDUCTIONS</p>
      {Object.entries(p.deductions).map(([k, v]) => <div key={k} className="flex justify-between text-sm py-1 text-rose-500"><span>{label(k)}</span><span>-{money(v)}</span></div>)}
      <div className="flex justify-between font-semibold border-t border-line mt-4 pt-3"><span>Net Pay</span><span>{money(p.net)}</span></div>
      <button className="btn w-full mt-4 no-print" onClick={() => window.print()}>Print</button>
    </Modal>
  );
}

export default function Salary() {
  const { user } = useAuth();
  return isStaff(user?.role) ? <StaffSalary /> : <MySalary />;
}

function MySalary() {
  const { data, error } = useApi<Payroll[]>("/payroll");
  const [slip, setSlip] = useState<Payroll | null>(null);
  const list = data ?? [];
  return (
    <>
      <PageHeader title="My Salary" sub="Your payslips and salary history" />
      <Loader error={error} ready={!!data}>
        <div className="grid sm:grid-cols-3 gap-6 mb-6">
          <StatCard label="Latest net pay" value={money(list[0]?.net)} icon={Wallet} hint={list[0]?.month} />
          <StatCard label="Gross salary" value={money(list[0]?.gross)} icon={CheckCircle} tone="emerald" />
          <StatCard label="Paid this year" value={money(list.filter(p => p.status === "Paid" && p.month.startsWith(thisMonth().slice(0, 4))).reduce((s, p) => s + p.net, 0))} icon={Hourglass} tone="sky" />
        </div>
        <Card title="Net Pay by Month" className="mb-6"><Bar3D data={[...list].reverse().slice(-12).map(p => ({ m: monthLabel(p.month), Net: p.net }))} x="m" bars={[{ key: "Net", color: "#6366f1" }]} money height={260} /></Card>
        <div className="card overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>Month</th><th>Gross</th><th>Deductions</th><th>Net</th><th>Status</th><th></th></tr></thead>
            <tbody>{list.map(p => (
              <tr key={p._id}><td>{p.month}</td><td>{money(p.gross)}</td><td className="text-rose-500">-{money(p.gross - p.net)}</td><td className="font-semibold">{money(p.net)}</td>
                <td><Badge tone={statusTone(p.status)}>{p.status}</Badge></td>
                <td><button className="btn-ghost flex items-center gap-1" onClick={() => setSlip(p)}><FileText size={14} />Payslip</button></td></tr>
            ))}</tbody>
          </table>
        </div>
      </Loader>
      {slip && <Payslip p={slip} onClose={() => setSlip(null)} />}
    </>
  );
}

function StaffSalary() {
  const [month, setMonth] = useState(thisMonth());
  const { data, error, reload } = useApi<Payroll[]>(`/payroll?month=${month}`);
  const [slip, setSlip] = useState<Payroll | null>(null);
  const list = data ?? [];
  const paid = list.filter(p => p.status === "Paid").length;
  // First visit to a month with no payroll: build it from employee salaries automatically
  const [tried, setTried] = useState<string[]>([]);
  useEffect(() => {
    if (data && !data.length && !tried.includes(month)) {
      setTried(t => [...t, month]);
      api("/payroll/generate", "POST", { month }).then(reload).catch(() => {});
    }
  }, [data, month, tried, reload]);

  return (
    <>
      <PageHeader title="Salary Management" sub="Monthly payroll and payslips" action={
        <div className="flex gap-2 flex-wrap">
          <input type="month" className="input w-44" value={month} onChange={e => setMonth(e.target.value)} />
          <button className="btn-ghost flex items-center gap-2" onClick={() => act(api("/payroll/generate", "POST", { month }), reload)}><RefreshCw size={14} />Generate</button>
          <button className="btn" disabled={!list.length || paid === list.length} onClick={() => confirm(`Pay all unpaid salaries for ${month}?`) && act(api(`/payroll/pay-all/${month}`, "PATCH"), reload)}>Pay All</button>
        </div>} />
      <div className="grid sm:grid-cols-3 gap-6 mb-6">
        <StatCard label="Net payroll" value={money(list.reduce((s, p) => s + p.net, 0))} icon={Wallet} />
        <StatCard label="Paid" value={paid} icon={CheckCircle} tone="emerald" />
        <StatCard label="Unpaid" value={list.length - paid} icon={Hourglass} tone="rose" />
      </div>
      <Card title="Gross vs Net by Employee" className="mb-6">
        <Bar3D data={list.map(p => ({ name: (p.employee?.name ?? "?").split(" ")[0], Gross: p.gross, Net: p.net }))} x="name" money
          bars={[{ key: "Gross", color: "#8b5cf6" }, { key: "Net", color: "#10b981" }]} height={270} />
      </Card>
      <Loader error={error} ready={!!data}>
        <div className="card overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>Employee</th><th>Gross</th><th>Deductions</th><th>Net Pay</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {list.map(p => (
                <tr key={p._id}>
                  <td><div className="flex items-center gap-3"><Avatar name={p.employee?.name} photo={p.employee?.photo} /><div><p>{p.employee?.name ?? "Deleted"}</p><p className="text-xs text-muted">{p.employee?.role}</p></div></div></td>
                  <td>{money(p.gross)}</td><td className="text-rose-500">-{money(p.gross - p.net)}</td><td className="font-semibold">{money(p.net)}</td>
                  <td><Badge tone={statusTone(p.status)}>{p.status}</Badge></td>
                  <td><div className="flex gap-2">
                    {p.status === "Unpaid" && <button className="btn-ghost" onClick={() => act(api(`/payroll/${p._id}/pay`, "PATCH"), reload)}>Pay</button>}
                    <button className="btn-ghost flex items-center gap-1" onClick={() => setSlip(p)}><FileText size={14} />Payslip</button>
                  </div></td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={6} className="text-center text-muted py-8">No payroll for {month} yet. Click <b>Generate</b> to create it from employee salaries.</td></tr>}
            </tbody>
          </table>
        </div>
      </Loader>
      {slip && <Payslip p={slip} onClose={() => setSlip(null)} />}
    </>
  );
}
