"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import type { Wage } from "@/lib/types";
import { PageHeader, Card, Field, Loader, money } from "@/components/ui";

const blank = { workerName: "", month: new Date().toISOString().slice(0, 7), rate: 120, days: 26, hours: 8, otHours: 0, otMultiplier: 2 };

export default function WagePage() {
  const { data, error, reload } = useApi<Wage[]>("/wages");
  const [f, setF] = useState(blank);
  const regular = f.rate * f.days * f.hours, ot = f.rate * f.otMultiplier * f.otHours;
  const num = (k: keyof typeof f, label: string) => (
    <Field label={label}><input type="number" min={0} className="input" value={f[k]} onChange={e => setF({ ...f, [k]: +e.target.value })} /></Field>
  );
  const save = (e: React.FormEvent) => {
    e.preventDefault();
    act(api("/wages", "POST", f), () => { reload(); setF({ ...f, workerName: "" }); });
  };

  return (
    <>
      <PageHeader title="Wage Management" sub="Hourly wage and overtime calculation" />
      <div className="grid lg:grid-cols-3 gap-6">
        <Card title="Wage Calculator" className="h-fit">
          <form onSubmit={save} className="space-y-3">
            <Field label="Worker name"><input required className="input" value={f.workerName} onChange={e => setF({ ...f, workerName: e.target.value })} /></Field>
            <Field label="Month"><input type="month" className="input" value={f.month} onChange={e => setF({ ...f, month: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-2">
              {num("rate", "Rate/hour (BDT)")}{num("days", "Working days")}{num("hours", "Hours/day")}{num("otHours", "OT hours")}
            </div>
            {num("otMultiplier", "OT multiplier")}
            <div className="border-t border-line pt-3 space-y-1 text-sm">
              <div className="flex justify-between"><span className="text-muted">Regular</span><span>{money(regular)}</span></div>
              <div className="flex justify-between"><span className="text-muted">Overtime</span><span>{money(ot)}</span></div>
              <div className="flex justify-between text-lg font-semibold pt-1"><span>Total</span><span className="text-brand2">{money(regular + ot)}</span></div>
            </div>
            <button className="btn w-full">Save Wage</button>
          </form>
        </Card>
        <div className="lg:col-span-2">
          <Loader error={error} ready={!!data}>
            <div className="card overflow-x-auto">
              <table className="tbl">
                <thead><tr><th>Worker</th><th>Month</th><th>Rate/hr</th><th>Days</th><th>OT hrs</th><th>Regular</th><th>OT Pay</th><th>Total</th><th></th></tr></thead>
                <tbody>
                  {data?.map(w => (
                    <tr key={w._id}>
                      <td>{w.workerName}</td><td>{w.month}</td><td>{money(w.rate)}</td><td>{w.days}</td><td>{w.otHours}</td>
                      <td>{money(w.regular)}</td><td>{money(w.otPay)}</td><td className="font-semibold">{money(w.total)}</td>
                      <td><button onClick={() => confirm("Delete?") && act(api(`/wages/${w._id}`, "DELETE"), reload)} className="text-muted hover:text-rose-400"><Trash2 size={16} /></button></td>
                    </tr>
                  ))}
                  {!data?.length && <tr><td colSpan={9} className="text-center text-muted py-8">No wage records</td></tr>}
                </tbody>
              </table>
            </div>
            {!!data?.length && <p className="text-right text-sm mt-3">Total wages: <b>{money(data.reduce((s, w) => s + w.total, 0))}</b></p>}
          </Loader>
        </div>
      </div>
    </>
  );
}
