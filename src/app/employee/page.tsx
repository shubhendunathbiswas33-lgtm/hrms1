"use client";
import Link from "next/link";
import { useState } from "react";
import { LayoutGrid, List, Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import type { Employee } from "@/lib/types";
import { PageHeader, Badge, Avatar, Loader, statusTone, money, fmtDate } from "@/components/ui";
import { useAuth } from "@/components/Providers";
import EmployeeForm, { blankEmployee, toForm, type EmpForm } from "@/components/EmployeeForm";

export default function EmployeePage() {
  const { user } = useAuth();
  const ceo = user?.role === "ceo";
  const { data, error, reload } = useApi<Employee[]>("/employees");
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("All");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [form, setForm] = useState<EmpForm | null>(null);

  const shown = (data ?? []).filter(e =>
    (dept === "All" || e.dept === dept) &&
    (e.name + e.empId + (e.role ?? "") + (e.phone ?? "") + (e.email ?? "")).toLowerCase().includes(q.toLowerCase()));
  const del = (e: Employee) => confirm(`Delete ${e.name}? This cannot be undone.`) && act(api(`/employees/${e._id}`, "DELETE"), reload);

  return (
    <>
      <PageHeader title="Employee" sub={data ? `${data.length} employees · click a person to see the full profile` : undefined}
        action={ceo ? <button className="btn flex items-center gap-2" onClick={() => setForm(blankEmployee)}><Plus size={16} /> Add Employee</button> : <span className="text-xs text-muted">Only the CEO / Boss can add or remove employees</span>} />
      <div className="card p-4 mb-6 flex gap-3 flex-wrap items-center">
        <input className="input max-w-xs" placeholder="Search name, ID, phone, email…" value={q} onChange={e => setQ(e.target.value)} />
        <select className="input max-w-48" value={dept} onChange={e => setDept(e.target.value)}>{["All", ...new Set((data ?? []).map(e => e.dept).filter(Boolean) as string[])].map(d => <option key={d}>{d}</option>)}</select>
        <div className="ml-auto flex gap-1">
          <button title="Cards" onClick={() => setView("grid")} className={view === "grid" ? "btn !p-2" : "btn-ghost !p-2"}><LayoutGrid size={16} /></button>
          <button title="Table" onClick={() => setView("list")} className={view === "list" ? "btn !p-2" : "btn-ghost !p-2"}><List size={16} /></button>
        </div>
      </div>

      <Loader error={error} ready={!!data}>
        {view === "grid" ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
            {shown.map(e => (
              <div key={e._id} className="card-3d p-5 text-center relative group">
                <div className="absolute right-3 top-3 flex gap-2 opacity-0 group-hover:opacity-100 transition">
                  <button title="Edit" onClick={() => setForm(toForm(e))} className="text-muted hover:text-brand2"><Pencil size={15} /></button>
                  {ceo && <button title="Delete" onClick={() => del(e)} className="text-muted hover:text-rose-500"><Trash2 size={15} /></button>}
                </div>
                <Link href={`/employee/${e._id}`} className="block">
                  <div className="mx-auto w-fit rounded-full p-1 bg-gradient-to-br from-brand2 to-sky-400 shadow-xl"><Avatar name={e.name} photo={e.photo} size={84} /></div>
                  <p className="font-semibold mt-3">{e.name}</p>
                  <p className="text-xs text-muted">{e.role} · {e.dept}</p>
                  <div className="flex justify-center gap-2 mt-2"><Badge tone={statusTone(e.status)}>{e.status}</Badge><Badge>{e.empId}</Badge></div>
                  <div className="text-xs text-muted mt-4 space-y-1 text-left bg-panel2 rounded-xl p-3">
                    <p className="flex items-center gap-2 truncate"><Mail size={12} />{e.email || "—"}</p>
                    <p className="flex items-center gap-2"><Phone size={12} />{e.phone || "—"}</p>
                    <p className="flex justify-between pt-1"><span>Salary</span><b className="text-fg">{money(e.salary)}</b></p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>Employee</th><th>ID</th><th>Department</th><th>Phone</th><th>Joined</th><th>Salary</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {shown.map(e => (
                  <tr key={e._id}>
                    <td><Link href={`/employee/${e._id}`} className="flex items-center gap-3 hover:text-brand2"><Avatar name={e.name} photo={e.photo} size={36} /><div><p>{e.name}</p><p className="text-xs text-muted">{e.role} · {e.email}</p></div></Link></td>
                    <td className="text-muted">{e.empId}</td><td>{e.dept}</td><td>{e.phone}</td><td>{fmtDate(e.joined)}</td><td>{money(e.salary)}</td>
                    <td><Badge tone={statusTone(e.status)}>{e.status}</Badge></td>
                    <td><div className="flex gap-3">
                      <button onClick={() => setForm(toForm(e))} className="text-muted hover:text-brand2"><Pencil size={16} /></button>
                      {ceo && <button onClick={() => del(e)} className="text-muted hover:text-rose-500"><Trash2 size={16} /></button>}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!shown.length && <p className="text-center text-muted py-8">No employees found</p>}
      </Loader>

      {form && <EmployeeForm initial={form} onClose={() => setForm(null)} onSaved={() => { setForm(null); reload(); }} />}
    </>
  );
}
