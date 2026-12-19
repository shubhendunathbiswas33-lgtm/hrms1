"use client";
import { useEffect, useState } from "react";
import { api, act, useApi } from "@/lib/api";
import type { Settings } from "@/lib/types";
import { PageHeader, Card, Field, Loader } from "@/components/ui";

export default function SettingsPage() {
  const { data, error, reload } = useApi<Settings>("/settings");
  const [s, setS] = useState<Settings | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (data) setS(data); }, [data]);

  const set = (k: keyof Settings, v: string | number | boolean) => { if (s) { setS({ ...s, [k]: v }); setSaved(false); } };
  const save = () => s && act(api("/settings", "PUT", s), () => { setSaved(true); reload(); });
  const toggle = (k: "notify" | "autoPayslip", label: string) => s && (
    <div className="flex items-center justify-between text-sm py-2">{label}
      <button type="button" onClick={() => set(k, !s[k])} className={`w-10 h-6 rounded-full p-0.5 transition ${s[k] ? "bg-brand" : "bg-line"}`}>
        <span className={`block w-5 h-5 bg-white rounded-full transition ${s[k] ? "translate-x-4" : ""}`} />
      </button>
    </div>
  );

  return (
    <>
      <PageHeader title="Settings" sub="System configuration" action={<button className="btn" disabled={!s} onClick={save}>{saved ? "Saved ✓" : "Save Changes"}</button>} />
      <Loader error={error} ready={!!s}>
        {s && <div className="grid lg:grid-cols-2 gap-6">
          <Card title="Company"><div className="space-y-3">
            <Field label="Company name"><input className="input" value={s.company} onChange={e => set("company", e.target.value)} /></Field>
            <Field label="HR email"><input type="email" className="input" value={s.email ?? ""} onChange={e => set("email", e.target.value)} /></Field>
            <Field label="Currency"><select className="input" value={s.currency} onChange={e => set("currency", e.target.value)}>{["BDT", "USD", "INR"].map(c => <option key={c}>{c}</option>)}</select></Field>
          </div></Card>
          <Card title="Attendance Rules"><div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Field label="Office start"><input type="time" className="input" value={s.officeStart} onChange={e => set("officeStart", e.target.value)} /></Field>
              <Field label="Office end"><input type="time" className="input" value={s.officeEnd} onChange={e => set("officeEnd", e.target.value)} /></Field>
            </div>
            <Field label="Late grace (minutes)"><input type="number" min={0} className="input" value={s.graceMinutes} onChange={e => set("graceMinutes", +e.target.value)} /></Field>
            <Field label="Weekend"><select className="input" value={s.weekend} onChange={e => set("weekend", e.target.value)}>{["Friday", "Friday & Saturday", "Saturday & Sunday"].map(c => <option key={c}>{c}</option>)}</select></Field>
          </div></Card>
          <Card title="Notifications">{toggle("notify", "Email notifications for leave requests")}{toggle("autoPayslip", "Auto-send payslips on payday")}</Card>
        </div>}
      </Loader>
    </>
  );
}
