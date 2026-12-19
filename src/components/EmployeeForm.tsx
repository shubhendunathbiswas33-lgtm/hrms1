"use client";
import { useState } from "react";
import { Camera, KeyRound } from "lucide-react";
import { api, act, resizeImage, useApi } from "@/lib/api";
import type { Employee } from "@/lib/types";
import { Avatar, Field, Modal } from "./ui";

/** Dropdown data from GET /api/employees/form-options */
export type FormOptions = { departments: string[]; roles: string[]; genders: string[]; statuses: string[]; loginRoles: string[] };
const FALLBACK: FormOptions = {
  departments: ["Engineering", "Design", "HR", "Finance"], roles: [], genders: ["Male", "Female", "Other"],
  statuses: ["Active", "On Leave", "Inactive"], loginRoles: [],
};

export type EmpForm = Omit<Employee, "_id" | "empId"> & { _id?: string };
export const blankEmployee: EmpForm = {
  name: "", photo: "", gender: "", dept: "", role: "", email: "", phone: "", address: "",
  emergencyContact: { name: "", relation: "", phone: "" }, dob: "", joined: "", salary: 30000, status: "Active",
  bank: { name: "", account: "", branch: "" },
};
const day = (d?: string) => (d ? d.slice(0, 10) : "");
export const toForm = (e: Employee): EmpForm => ({
  ...blankEmployee, ...e, dob: day(e.dob), joined: day(e.joined),
  bank: { ...blankEmployee.bank, ...e.bank }, emergencyContact: { ...blankEmployee.emergencyContact, ...e.emergencyContact },
});

export function PhotoPicker({ name, photo, onChange }: { name: string; photo?: string; onChange: (p: string) => void }) {
  const pick = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return alert("Please choose an image file");
    onChange(await resizeImage(f));
  };
  return (
    <div className="flex items-center gap-4">
      <Avatar name={name || "?"} photo={photo || undefined} size={72} />
      <div className="flex gap-2 flex-wrap">
        <label className="btn-ghost flex items-center gap-2 cursor-pointer"><Camera size={14} />Upload photo
          <input type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} /></label>
        {photo && <button type="button" className="btn-ghost text-rose-500" onClick={() => onChange("")}>Remove</button>}
      </div>
    </div>
  );
}

/**
 * Add / edit employee.
 * - New (CEO): POST /api/employees/form — optionally also creates the login account.
 * - Edit (CEO/HR): PUT /api/employees/:id
 * Department and Designation come from /api/employees/form-options; a new value can be typed in.
 */
export default function EmployeeForm({ initial, onClose, onSaved, withLogin = false }: {
  initial: EmpForm; onClose: () => void; onSaved: () => void; withLogin?: boolean;
}) {
  const { data: opts } = useApi<FormOptions>("/employees/form-options");
  const o = opts ?? FALLBACK;
  const [f, setF] = useState(initial);
  const [login, setLogin] = useState({ on: withLogin, email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const isNew = !f._id;
  const set = <K extends keyof EmpForm>(k: K, v: EmpForm[K]) => setF({ ...f, [k]: v });

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { _id, ...body } = f;
    const clean = { ...body, dob: body.dob || undefined, joined: body.joined || undefined };
    setBusy(true);
    await act(
      isNew
        ? api("/employees/form", "POST", login.on ? { ...clean, login: { email: login.email, password: login.password } } : clean)
        : api(`/employees/${_id}`, "PUT", clean),
      onSaved,
    );
    setBusy(false);
  };

  return (
    <Modal title={isNew ? "Add Employee" : `Edit ${f.name}`} onClose={onClose} wide>
      <form onSubmit={save} className="space-y-4">
        <PhotoPicker name={f.name} photo={f.photo} onChange={p => set("photo", p)} />

        <p className="text-xs text-muted tracking-widest pt-2">PERSONAL</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Full name *"><input required className="input" value={f.name} onChange={e => set("name", e.target.value)} /></Field>
          <Field label="Gender"><select className="input" value={f.gender} onChange={e => set("gender", e.target.value)}>
            <option value="">—</option>{o.genders.map(g => <option key={g}>{g}</option>)}</select></Field>
          <Field label="Date of birth"><input type="date" className="input" value={f.dob} onChange={e => set("dob", e.target.value)} /></Field>
          <Field label="Status"><select className="input" value={f.status} onChange={e => set("status", e.target.value as EmpForm["status"])}>
            {o.statuses.map(s => <option key={s}>{s}</option>)}</select></Field>
        </div>

        <p className="text-xs text-muted tracking-widest pt-2">CONTACT</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Email"><input type="email" className="input" value={f.email} onChange={e => set("email", e.target.value)} /></Field>
          <Field label="Phone number"><input className="input" value={f.phone} onChange={e => set("phone", e.target.value)} /></Field>
        </div>
        <Field label="Address"><input className="input" value={f.address} onChange={e => set("address", e.target.value)} /></Field>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Emergency contact"><input className="input" value={f.emergencyContact?.name} onChange={e => set("emergencyContact", { ...f.emergencyContact, name: e.target.value })} /></Field>
          <Field label="Relation"><input className="input" value={f.emergencyContact?.relation} onChange={e => set("emergencyContact", { ...f.emergencyContact, relation: e.target.value })} /></Field>
          <Field label="Their phone"><input className="input" value={f.emergencyContact?.phone} onChange={e => set("emergencyContact", { ...f.emergencyContact, phone: e.target.value })} /></Field>
        </div>

        <p className="text-xs text-muted tracking-widest pt-2">JOB & SALARY</p>
        <div className="grid sm:grid-cols-2 gap-3">
          <Field label="Designation / role (pick or type new)">
            <input list="emp-roles" className="input" value={f.role} onChange={e => set("role", e.target.value)} placeholder="e.g. Software Engineer" />
            <datalist id="emp-roles">{o.roles.map(r => <option key={r} value={r} />)}</datalist>
          </Field>
          <Field label="Department (pick or type new)">
            <input list="emp-depts" className="input" value={f.dept} onChange={e => set("dept", e.target.value)} placeholder="e.g. Engineering" />
            <datalist id="emp-depts">{o.departments.map(d => <option key={d} value={d} />)}</datalist>
          </Field>
          <Field label="Joining date"><input type="date" className="input" value={f.joined} onChange={e => set("joined", e.target.value)} /></Field>
          <Field label="Monthly salary (BDT)"><input type="number" min={0} className="input" value={f.salary} onChange={e => set("salary", +e.target.value)} /></Field>
        </div>

        <p className="text-xs text-muted tracking-widest pt-2">BANK ACCOUNT</p>
        <div className="grid sm:grid-cols-3 gap-3">
          <Field label="Bank name"><input className="input" value={f.bank?.name} onChange={e => set("bank", { ...f.bank, name: e.target.value })} /></Field>
          <Field label="Branch"><input className="input" value={f.bank?.branch} onChange={e => set("bank", { ...f.bank, branch: e.target.value })} /></Field>
          <Field label="Account number"><input className="input" value={f.bank?.account} onChange={e => set("bank", { ...f.bank, account: e.target.value })} /></Field>
        </div>

        {isNew && (
          <div className="rounded-xl border border-line bg-panel2 p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input type="checkbox" checked={login.on} onChange={e => setLogin({ ...login, on: e.target.checked })} />
              <KeyRound size={14} /> Also create a login account for this employee
            </label>
            {login.on && (
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Login email *"><input required type="email" className="input" value={login.email} onChange={e => setLogin({ ...login, email: e.target.value })} placeholder={f.email || "name@company.com"} /></Field>
                <Field label="Password * (min 6)"><input required minLength={6} type="password" className="input" value={login.password} onChange={e => setLogin({ ...login, password: e.target.value })} /></Field>
              </div>
            )}
          </div>
        )}

        <button disabled={busy} className="btn w-full">{busy ? "Saving…" : isNew ? (login.on ? "Create employee & login" : "Create employee") : "Save changes"}</button>
      </form>
    </Modal>
  );
}
