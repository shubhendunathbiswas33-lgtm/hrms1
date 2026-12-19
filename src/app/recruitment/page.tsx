"use client";
import { useState } from "react";
import { ChevronRight, Plus, Trash2, X } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import type { Candidate } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { isStaff } from "@/lib/roles";
import { PageHeader, Avatar, Badge, Field, Loader, Modal, fmtDate } from "@/components/ui";

const STAGES = ["Screening", "Interview", "Offer", "Hired"];
const blank = { name: "", email: "", phone: "", position: "", score: 70 };

export default function Recruitment() {
  const { user } = useAuth();
  const staff = isStaff(user?.role);
  const { data, error, reload } = useApi<Candidate[]>("/candidates");
  const [form, setForm] = useState<typeof blank | null>(null);
  const list = data ?? [];
  const positions = Object.entries(list.filter(c => c.stage !== "Hired" && c.stage !== "Rejected")
    .reduce<Record<string, number>>((a, c) => { const p = c.position || "Other"; a[p] = (a[p] ?? 0) + 1; return a; }, {}));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (form) act(api("/candidates", "POST", form), () => { reload(); setForm(null); });
  };

  return (
    <>
      <PageHeader title="Recruitment" sub="Hiring pipeline and candidates"
        action={staff ? <button className="btn flex items-center gap-2" onClick={() => setForm(blank)}><Plus size={16} />Add Candidate</button> : undefined} />
      <Loader error={error} ready={!!data}>
        <div className="flex gap-3 flex-wrap mb-6">
          {positions.map(([p, n]) => <div key={p} className="card px-4 py-3 text-sm flex gap-2 items-center">{p} <Badge tone="blue">{n} in pipeline</Badge></div>)}
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
          {STAGES.map(s => {
            const items = list.filter(c => c.stage === s);
            return (
              <div key={s} className="card-3d p-4">
                <div className="flex justify-between mb-3"><h3 className="font-semibold">{s}</h3><span className="text-xs text-muted">{items.length}</span></div>
                <div className="space-y-3">
                  {items.map(c => (
                    <div key={c._id} className="bg-panel2 rounded-lg p-3 group">
                      <div className="flex items-center gap-2">
                        <Avatar name={c.name} />
                        <div className="flex-1 min-w-0"><p className="text-sm truncate">{c.name}</p><p className="text-xs text-muted truncate">{c.position}</p></div>
                        {staff && <button title="Delete" onClick={() => confirm(`Delete ${c.name}?`) && act(api(`/candidates/${c._id}`, "DELETE"), reload)} className="text-muted hover:text-rose-400 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>}
                      </div>
                      <div className="flex justify-between items-center mt-3 text-xs text-muted">
                        <span>Score {c.score ?? "-"} · {fmtDate(c.createdAt)}</span>
                        {staff && s !== "Hired" && <div className="flex gap-2">
                          <button title="Reject" onClick={() => act(api(`/candidates/${c._id}`, "PUT", { stage: "Rejected" }), reload)} className="text-rose-400"><X size={14} /></button>
                          <button onClick={() => act(api(`/candidates/${c._id}/advance`, "PATCH"), reload)} className="flex items-center text-brand2 hover:underline">Next<ChevronRight size={14} /></button>
                        </div>}
                      </div>
                    </div>
                  ))}
                  {!items.length && <p className="text-xs text-muted">No candidates</p>}
                </div>
              </div>
            );
          })}
        </div>
        {list.some(c => c.stage === "Rejected") && (
          <p className="text-sm text-muted mt-6">Rejected: {list.filter(c => c.stage === "Rejected").map(c => c.name).join(", ")}</p>
        )}
      </Loader>

      {form && (
        <Modal title="New Candidate" onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Name"><input required className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Position"><input required className="input" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Email"><input type="email" className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Phone"><input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></Field>
            </div>
            <Field label="Score (0-100)"><input type="number" min={0} max={100} className="input" value={form.score} onChange={e => setForm({ ...form, score: +e.target.value })} /></Field>
            <button className="btn w-full">Save</button>
          </form>
        </Modal>
      )}
    </>
  );
}
