"use client";
import { useState } from "react";
import { Megaphone, Trash2 } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import { isStaff } from "@/lib/roles";
import type { Notice } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { PageHeader, Card, Badge, Loader, fmtDate } from "@/components/ui";

const TONE: Record<string, string> = { Holiday: "rose", HR: "", Policy: "amber", Event: "emerald", General: "sky" };

export default function NoticeBoard() {
  const { user } = useAuth();
  const staff = isStaff(user?.role);
  const { data, error, reload } = useApi<Notice[]>("/notices");
  const [form, setForm] = useState({ title: "", body: "", tag: "General" });

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    act(api("/notices", "POST", form), () => { reload(); setForm({ title: "", body: "", tag: "General" }); });
  };

  return (
    <>
      <PageHeader title="Notice Board" sub="Company notices and announcements" />
      <div className={`grid gap-6 ${staff ? "lg:grid-cols-3" : ""}`}>
        {staff && (
          <Card title="Post a Notice" className="h-fit">
            <form onSubmit={add} className="space-y-3">
              <input required className="input" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              <textarea className="input h-28" placeholder="Details" value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} />
              <select className="input" value={form.tag} onChange={e => setForm({ ...form, tag: e.target.value })}>
                {Object.keys(TONE).map(t => <option key={t}>{t}</option>)}
              </select>
              <button className="btn w-full">Publish</button>
            </form>
          </Card>
        )}
        <div className={`space-y-4 ${staff ? "lg:col-span-2" : ""}`}>
          <Loader error={error} ready={!!data}>
            {data?.map(n => (
              <div key={n._id} className="card-3d p-5 flex gap-4">
                <div className={`icon-3d ${TONE[n.tag] ?? ""} w-11 h-11`}><Megaphone size={18} /></div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap"><h3 className="font-semibold">{n.title}</h3><Badge tone="blue">{n.tag}</Badge></div>
                  <p className="text-sm text-muted mt-1 whitespace-pre-line">{n.body}</p>
                  <p className="text-xs text-muted mt-2">{fmtDate(n.createdAt)}</p>
                </div>
                {staff && <button onClick={() => confirm("Delete this notice?") && act(api(`/notices/${n._id}`, "DELETE"), reload)} className="text-muted hover:text-rose-500 h-fit"><Trash2 size={16} /></button>}
              </div>
            ))}
            {data?.length === 0 && <p className="text-muted text-sm">No notices yet.</p>}
          </Loader>
        </div>
      </div>
    </>
  );
}
