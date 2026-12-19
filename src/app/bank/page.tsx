"use client";
import { useState } from "react";
import { Eye, EyeOff, Pencil } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import type { Bank, Employee } from "@/lib/types";
import { PageHeader, Avatar, Field, Loader, Modal } from "@/components/ui";

const mask = (a?: string) => !a ? "-" : "•••• " + a.slice(-4);

export default function BankPage() {
  const { data, error, reload } = useApi<Pick<Employee, "_id" | "empId" | "name" | "bank" | "photo">[]>("/bank");
  const [show, setShow] = useState(false);
  const [edit, setEdit] = useState<{ id: string; name: string; bank: Bank } | null>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (edit) act(api(`/bank/${edit.id}`, "PUT", edit.bank), () => { reload(); setEdit(null); });
  };

  return (
    <>
      <PageHeader title="Bank" sub="Employee bank accounts for salary disbursement"
        action={<button className="btn-ghost flex items-center gap-2" onClick={() => setShow(!show)}>{show ? <EyeOff size={16} /> : <Eye size={16} />}{show ? "Hide" : "Show"} numbers</button>} />
      <Loader error={error} ready={!!data}>
        <div className="card overflow-x-auto">
          <table className="tbl">
            <thead><tr><th>Employee</th><th>Bank</th><th>Branch</th><th>Account No.</th><th></th></tr></thead>
            <tbody>
              {data?.map(e => (
                <tr key={e._id}>
                  <td><div className="flex items-center gap-3"><Avatar name={e.name} photo={e.photo} /><div><p>{e.name}</p><p className="text-xs text-muted">{e.empId}</p></div></div></td>
                  <td>{e.bank?.name || <span className="text-amber-400 text-xs">Not set</span>}</td><td>{e.bank?.branch || "-"}</td>
                  <td className="font-mono">{show ? e.bank?.account || "-" : mask(e.bank?.account)}</td>
                  <td><button onClick={() => setEdit({ id: e._id, name: e.name, bank: { name: "", branch: "", account: "", ...e.bank } })} className="text-muted hover:text-brand2"><Pencil size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Loader>
      {edit && (
        <Modal title={`Bank · ${edit.name}`} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Bank name"><input required className="input" value={edit.bank.name} onChange={e => setEdit({ ...edit, bank: { ...edit.bank, name: e.target.value } })} /></Field>
            <Field label="Branch"><input className="input" value={edit.bank.branch} onChange={e => setEdit({ ...edit, bank: { ...edit.bank, branch: e.target.value } })} /></Field>
            <Field label="Account number"><input required className="input" value={edit.bank.account} onChange={e => setEdit({ ...edit, bank: { ...edit.bank, account: e.target.value } })} /></Field>
            <button className="btn w-full">Save</button>
          </form>
        </Modal>
      )}
    </>
  );
}
