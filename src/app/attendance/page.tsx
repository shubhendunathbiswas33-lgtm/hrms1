"use client";
import { useEffect, useState } from "react";
import { LogIn, LogOut, UserCheck, UserX, Clock } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import { isStaff } from "@/lib/roles";
import type { Attendance, Employee } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { PageHeader, Card, StatCard, Badge, Avatar, Loader, statusTone, fmtTime, fmtDate, todayISO } from "@/components/ui";
import { Bar3D } from "@/components/Charts";

const hours = (a: Attendance) => a.checkIn && a.checkOut ? Math.round((+new Date(a.checkOut) - +new Date(a.checkIn)) / 36e5 * 10) / 10 : 0;

export default function AttendancePage() {
  const { user } = useAuth();
  const staff = isStaff(user?.role);
  const [date, setDate] = useState(todayISO());
  const [emp, setEmp] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  // Staff: one day for everyone. Employee: all own records.
  const { data, error, reload } = useApi<Attendance[]>(staff ? `/attendance?date=${date}` : "/attendance");
  const { data: emps } = useApi<Employee[]>(staff ? "/employees?status=Active" : null);
  useEffect(() => { setNow(new Date()); const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);

  const list = data ?? [];
  const today = todayISO();
  const mine = staff ? list.find(a => a.employee?._id === emp && a.date === today) : list.find(a => a.date === today);
  const month = today.slice(0, 7);
  const scope = staff ? list : list.filter(a => a.date.startsWith(month));
  const count = (s: string) => scope.filter(a => a.status === s).length;
  const canAct = staff ? !!emp && date === today : true;
  const body = staff ? { employee: emp } : {};

  return (
    <>
      <PageHeader title="Attendance" sub={staff ? "Check-in, check-out and daily log" : "Your check-in, check-out and history"}
        action={staff ? <input type="date" className="input w-44" value={date} onChange={e => setDate(e.target.value)} /> : undefined} />
      <div className="grid lg:grid-cols-4 gap-6 mb-6">
        <Card className="text-center">
          <p className="text-3xl font-bold tabular-nums">{now ? now.toLocaleTimeString() : "--:--:--"}</p>
          <p className="text-xs text-muted mb-3">{now?.toDateString()}</p>
          {staff && (
            <select className="input mb-3" value={emp} onChange={e => setEmp(e.target.value)}>
              <option value="">Select employee…</option>
              {emps?.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
            </select>
          )}
          <div className="flex gap-2">
            <button disabled={!canAct || !!mine} onClick={() => act(api("/attendance/check-in", "POST", body), reload)} className="btn flex-1 flex items-center justify-center gap-2"><LogIn size={16} />In</button>
            <button disabled={!canAct || !mine?.checkIn || !!mine?.checkOut} onClick={() => act(api("/attendance/check-out", "POST", body), reload)} className="btn-ghost flex-1 flex items-center justify-center gap-2"><LogOut size={16} />Out</button>
          </div>
          {(emp || !staff) && <p className="text-xs text-muted mt-3">In: {fmtTime(mine?.checkIn)} · Out: {fmtTime(mine?.checkOut)}</p>}
        </Card>
        <StatCard label={staff ? "Present" : "Present this month"} value={count("Present") + count("Late")} icon={UserCheck} tone="emerald" />
        <StatCard label="Late arrivals" value={count("Late")} icon={Clock} tone="amber" />
        <StatCard label="Absent" value={count("Absent")} icon={UserX} tone="rose" />
      </div>

      <Card title={staff ? `Hours worked · ${fmtDate(date)}` : "Your daily hours (last 20 days)"} className="mb-6">
        <Bar3D data={(staff ? list : list.slice(0, 20).reverse()).map(a => ({ name: staff ? (a.employee?.name ?? "?").split(" ")[0] : a.date.slice(5), Hours: hours(a) }))} x="name" bars={[{ key: "Hours", color: "#06b6d4" }]} height={240} />
      </Card>

      <Loader error={error} ready={!!data}>
        <div className="card overflow-x-auto">
          <table className="tbl">
            <thead><tr>{staff ? <th>Employee</th> : <th>Date</th>}<th>Check In</th><th>Check Out</th><th>Worked</th><th>Status</th></tr></thead>
            <tbody>
              {list.map(a => (
                <tr key={a._id}>
                  <td>{staff ? <div className="flex items-center gap-3"><Avatar name={a.employee?.name} photo={a.employee?.photo} />{a.employee?.name ?? "Deleted"}</div> : fmtDate(a.date)}</td>
                  <td>{fmtTime(a.checkIn)}</td><td>{a.checkIn && !a.checkOut ? "Working…" : fmtTime(a.checkOut)}</td><td>{hours(a) ? hours(a) + "h" : "-"}</td>
                  <td><Badge tone={statusTone(a.status)}>{a.status}</Badge></td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={5} className="text-center text-muted py-8">No attendance recorded</td></tr>}
            </tbody>
          </table>
        </div>
      </Loader>
    </>
  );
}
