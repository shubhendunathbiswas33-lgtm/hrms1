"use client";
import { useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import { isStaff } from "@/lib/roles";
import type { Employee, Rating } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { PageHeader, Card, Avatar, Loader, fmtDate } from "@/components/ui";
import { Bar3D } from "@/components/Charts";

function Stars({ value }: { value: number }) {
  return <div className="flex">{[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-line"} />)}</div>;
}
const quarter = () => { const d = new Date(); return `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}`; };

export default function Ratings() {
  const { user } = useAuth();
  const staff = isStaff(user?.role);
  const { data, error, reload } = useApi<Rating[]>("/ratings");
  const { data: emps } = useApi<Employee[]>(staff ? "/employees" : null);
  const [form, setForm] = useState({ employee: "", reviewer: user?.name ?? "Admin", score: 4, period: quarter(), comment: "" });
  const list = data ?? [];
  const avg = list.length ? list.reduce((s, r) => s + r.score, 0) / list.length : 0;

  // Average score per employee for the chart
  const per = Object.values(list.reduce<Record<string, { name: string; sum: number; n: number }>>((a, r) => {
    const k = r.employee?._id ?? "x"; a[k] ??= { name: (r.employee?.name ?? "Deleted").split(" ")[0], sum: 0, n: 0 }; a[k].sum += r.score; a[k].n++; return a;
  }, {})).map(x => ({ name: x.name, Rating: Math.round(x.sum / x.n * 10) / 10 }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employee) return alert("Select an employee");
    act(api("/ratings", "POST", form), () => { reload(); setForm({ ...form, comment: "" }); });
  };

  return (
    <>
      <PageHeader title="Ratings & Feedbacks" sub={staff ? "Performance reviews" : "Reviews you have received"} />
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <Card><p className="text-muted text-sm">Average rating</p><p className="text-5xl font-bold my-2">{avg.toFixed(1)}</p><Stars value={avg} /><p className="text-xs text-muted mt-2">{list.length} reviews</p></Card>
          {staff && (
            <Card title="Give Feedback">
              <form onSubmit={submit} className="space-y-3">
                <select className="input" value={form.employee} onChange={e => setForm({ ...form, employee: e.target.value })}>
                  <option value="">Select employee…</option>
                  {emps?.map(e => <option key={e._id} value={e._id}>{e.name}</option>)}
                </select>
                <div className="flex gap-1">{[1, 2, 3, 4, 5].map(i => (
                  <button type="button" key={i} onClick={() => setForm({ ...form, score: i })}><Star size={26} className={i <= form.score ? "fill-amber-400 text-amber-400 drop-shadow" : "text-line"} /></button>
                ))}</div>
                <div className="grid grid-cols-2 gap-2">
                  <input className="input" placeholder="Reviewer" value={form.reviewer} onChange={e => setForm({ ...form, reviewer: e.target.value })} />
                  <input className="input" placeholder="Period" value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} />
                </div>
                <textarea className="input h-24" placeholder="Comment" value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} />
                <button className="btn w-full">Submit Review</button>
              </form>
            </Card>
          )}
        </div>
        <div className="lg:col-span-2 space-y-4">
          {staff && <Card title="Average Rating by Employee"><Bar3D data={per} x="name" bars={[{ key: "Rating", color: "#f59e0b" }]} height={240} /></Card>}
          <Loader error={error} ready={!!data}>
            {list.map(r => (
              <div key={r._id} className="card-3d p-5 flex gap-4">
                <Avatar name={r.employee?.name} photo={r.employee?.photo} size={42} />
                <div className="flex-1">
                  <div className="flex justify-between flex-wrap gap-2"><p className="font-medium">{r.employee?.name ?? "Deleted employee"}</p><Stars value={r.score} /></div>
                  <p className="text-sm mt-1">{r.comment}</p>
                  <p className="text-xs text-muted mt-2">By {r.reviewer} · {r.period} · {r.score.toFixed(1)} · {fmtDate(r.createdAt)}</p>
                </div>
                {staff && <button onClick={() => confirm("Delete review?") && act(api(`/ratings/${r._id}`, "DELETE"), reload)} className="text-muted hover:text-rose-500 h-fit"><Trash2 size={16} /></button>}
              </div>
            ))}
            {!list.length && <p className="text-sm text-muted">No reviews yet.</p>}
          </Loader>
        </div>
      </div>
    </>
  );
}
