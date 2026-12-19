"use client";
import { Download, Star, Users, Briefcase, CalendarOff } from "lucide-react";
import { useApi } from "@/lib/api";
import { isStaff } from "@/lib/roles";
import type { Dashboard, Employee } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { PageHeader, Card, Loader, StatCard } from "@/components/ui";
import { PayrollChart, DonutChart, Bar3D, monthLabel } from "@/components/Charts";

type Reports = {
  attendance: { _id: { month: string; status: string }; count: number }[];
  leaves: { _id: { type: string; status: string }; days: number }[];
  recruitment: { _id: string; count: number }[];
  rating: { avg: number; count: number };
};

function exportCsv(rows: Employee[]) {
  const head = ["ID", "Name", "Department", "Designation", "Email", "Phone", "Address", "Salary", "Bank", "Account", "Status"];
  const body = rows.map(e => [e.empId, e.name, e.dept, e.role, e.email, e.phone, e.address, e.salary, e.bank?.name, e.bank?.account, e.status].map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
  const url = URL.createObjectURL(new Blob(["\uFEFF" + [head.join(","), ...body].join("\n")], { type: "text/csv" }));
  Object.assign(document.createElement("a"), { href: url, download: "employees.csv" }).click();
}

export default function Report() {
  const { user } = useAuth();
  const staff = isStaff(user?.role);
  const { data: r, error } = useApi<Reports>("/reports");
  const { data: d } = useApi<Dashboard>("/dashboard");
  const { data: emps } = useApi<Employee[]>(staff ? "/employees" : null);

  const attendance = Object.values((r?.attendance ?? []).reduce<Record<string, Record<string, string | number>>>((acc, x) => {
    const m = x._id.month; acc[m] ??= { m: monthLabel(m), Present: 0, Late: 0, Absent: 0 };
    acc[m][x._id.status] = x.count; return acc;
  }, {}));
  const leaves = Object.values((r?.leaves ?? []).reduce<Record<string, Record<string, string | number>>>((acc, x) => {
    const t = x._id.type; acc[t] ??= { t, Approved: 0, Pending: 0, Rejected: 0 };
    acc[t][x._id.status] = x.days; return acc;
  }, {}));

  return (
    <>
      <PageHeader title="Report" sub="HR analytics and reports"
        action={staff ? <button disabled={!emps} className="btn flex items-center gap-2" onClick={() => emps && exportCsv(emps)}><Download size={16} />Export Employees CSV</button> : undefined} />
      <Loader error={error} ready={!!r && !!d}>
        {r && d && <>
          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
            <StatCard label="Active employees" value={d.totalEmployees} icon={Users} />
            <StatCard label="On leave now" value={d.onLeave} icon={CalendarOff} tone="amber" />
            <StatCard label="Candidates" value={r.recruitment.reduce((s, x) => s + x.count, 0)} icon={Briefcase} tone="emerald" />
            <StatCard label={`Avg rating (${r.rating.count})`} value={r.rating.avg.toFixed(1)} icon={Star} tone="rose" />
          </div>
          <div className="grid lg:grid-cols-2 gap-6">
            <Card title="Attendance by Month"><Bar3D data={attendance} x="m" stacked bars={[{ key: "Present", color: "#10b981" }, { key: "Late", color: "#f59e0b" }, { key: "Absent", color: "#f43f5e" }]} /></Card>
            <Card title="Leave Days by Type"><Bar3D data={leaves} x="t" bars={[{ key: "Approved", color: "#10b981" }, { key: "Pending", color: "#f59e0b" }, { key: "Rejected", color: "#f43f5e" }]} /></Card>
            {staff && <Card title="Payroll Trend"><PayrollChart data={(d.payrollByMonth ?? []).slice(-12)} /></Card>}
            <Card title="Headcount by Department"><DonutChart data={d.byDept.map(x => ({ name: x._id ?? "Other", value: x.count }))} /></Card>
            <Card title="Recruitment Pipeline"><Bar3D data={r.recruitment.map(x => ({ stage: x._id, Candidates: x.count }))} x="stage" bars={[{ key: "Candidates", color: "#8b5cf6" }]} /></Card>
          </div>
        </>}
      </Loader>
    </>
  );
}
