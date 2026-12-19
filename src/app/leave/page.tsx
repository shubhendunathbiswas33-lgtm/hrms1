"use client";
import { useState } from "react";
import { Check, Trash2, X } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import { isStaff } from "@/lib/roles";
import type { Employee, Leave } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { PageHeader, Card, Badge, Avatar, Loader, statusTone, fmtDate } from "@/components/ui";

const QUOTA: Record<string, number> = { Casual: 10, Sick: 14, Annual: 20 };

export default function LeavePage() {
  const { user } = useAuth();
  const staff = isStaff(user?.role);
  const { data, error, reload } = useApi<Leave[]>("/leaves");
  const { data: emps } = useApi<Employee[]>(staff ? "/employees" : null);
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({ employee: "", type: "Casual", from: "", to: "", reason: "" });
  const list = data ?? [];
  const who = staff ? form.employee : user?.employee?._id ?? "";
  const used = (t: string) => list.filter(l => l.employee?._id === who && l.type === t && l.status === "Approved").reduce((s, l) => s + l.days, 0);

  const apply = (e: React.FormEvent) => {
    e.preventDefault();
    if (staff && !form.employee) return alert("Select an employee");
    if (form.to < form.from) return alert("End date must be after start date");
    act(api("/leaves", "POST", form), () => { reload(); setForm({ ...form, from: "", to: "", reason: "" }); });
  };
  const decide = (id: string, action: "approve" | "reject") => act(api(`/leaves/${id}/${action}`, "PATCH"), reload);

  return (
    <>
      <PageHeader title="Leave" sub={staff ? "Leave applications and approval" : "Apply for leave and track your requests"} />
      <div className="grid sm:grid-cols-3 gap-6 mb-6">
        {Object.entries(QUOTA).map(([t, total], i) => (
          <div key={t} className="card-3d p-5">
            <div className="flex justify-between text-sm"><span className="font-medium">{t} Leave</span><span className="text-muted">{who ? `${total - used(t)}/${total} left` : `${total} days/year`}</span></div>
            <div className="h-3 bg-panel2 rounded-full mt-3 shadow-inner"><div className={`h-3 rounded-full bg-gradient-to-r ${["from-indigo-400 to-indigo-600", "from-rose-400 to-rose-600", "from-emerald-400 to-emerald-600"][i]} shadow`} style={{ width: `${Math.min(100, (used(t) / total) * 100)}%` }} /></div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <Card title="Apply for Leave" className="h-fit">
          <form onSubmit={apply} className="space-y-3">
            {staff && (
              <select className="input" value={form.employee} onChange={e => setForm({ ...form, employee: e.target.value })}>
                <option value="">Select employee…</option>
                {emps?.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
              </select>
            )}
            <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{Object.keys(QUOTA).map(t => <option key={t}>{t}</option>)}</select>
            <div className="grid grid-cols-2 gap-2">
              <input required type="date" className="input" value={form.from} onChange={e => setForm({ ...form, from: e.target.value })} />
              <input required type="date" className="input" value={form.to} onChange={e => setForm({ ...form, to: e.target.value })} />
            </div>
            <textarea className="input h-20" placeholder="Reason" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} />
            <button className="btn w-full">Submit</button>
          </form>
        </Card>
        <div className="lg:col-span-2">
          <div className="flex gap-2 mb-3 flex-wrap">
            {["All", "Pending", "Approved", "Rejected"].map(s => <button key={s} onClick={() => setFilter(s)} className={filter === s ? "btn !py-1.5" : "btn-ghost"}>{s}</button>)}
          </div>
          <Loader error={error} ready={!!data}>
            <div className="card overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Days</th><th>Status</th>{staff && <th>Action</th>}</tr></thead>
                <tbody>
                  {list.filter(l => filter === "All" || l.status === filter).map(l => (
                    <tr key={l._id}>
                      <td><div className="flex items-center gap-3"><Avatar name={l.employee?.name} photo={l.employee?.photo} /><div><p>{l.employee?.name ?? "Deleted"}</p><p className="text-xs text-muted">{l.reason}</p></div></div></td>
                      <td>{l.type}</td><td className="text-xs">{fmtDate(l.from)}<br />{fmtDate(l.to)}</td><td>{l.days}</td>
                      <td><Badge tone={statusTone(l.status)}>{l.status}</Badge></td>
                      {staff && <td><div className="flex gap-2">
                        {l.status === "Pending" && <>
                          <button title="Approve" onClick={() => decide(l._id, "approve")} className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500"><Check size={14} /></button>
                          <button title="Reject" onClick={() => decide(l._id, "reject")} className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500"><X size={14} /></button>
                        </>}
                        <button title="Delete" onClick={() => confirm("Delete this request?") && act(api(`/leaves/${l._id}`, "DELETE"), reload)} className="p-1.5 text-muted hover:text-rose-500"><Trash2 size={14} /></button>
                      </div></td>}
                    </tr>
                  ))}
                  {!list.length && <tr><td colSpan={6} className="text-center text-muted py-8">No leave requests</td></tr>}
                </tbody>
              </table>
            </div>
          </Loader>
        </div>
      </div>
    </>
  );
}
