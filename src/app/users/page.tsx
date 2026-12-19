"use client";
import { useState } from "react";
import { Briefcase, Crown, KeyRound, Pencil, Plus, ShieldCheck, Tag, Trash2, User, UserPlus, Users } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import { PRIVILEGES, ROLE_LABEL, type Role } from "@/lib/roles";
import type { Account, Employee } from "@/lib/types";
import { useAuth } from "@/components/Providers";
import { Avatar, Badge, Card, Field, Loader, Modal, PageHeader, money, statusTone } from "@/components/ui";
import EmployeeForm, { blankEmployee } from "@/components/EmployeeForm";

const ICONS: Record<Role, { icon: typeof User; tone: string }> = {
  ceo: { icon: Crown, tone: "rose" }, admin: { icon: ShieldCheck, tone: "" }, employee: { icon: User, tone: "emerald" }, client: { icon: Briefcase, tone: "amber" },
};
type Tab = "users" | "employee" | "roles";
type JobRole = { _id: string; name: string; dept?: string; description?: string };

export default function UsersPage() {
  const { user } = useAuth();
  const ceo = user?.role === "ceo";
  const [tab, setTab] = useState<Tab>("users");
  const tabs: { id: Tab; label: string; icon: typeof User; show: boolean }[] = [
    { id: "users", label: "Users", icon: Users, show: true },
    { id: "employee", label: "Add Employee", icon: UserPlus, show: ceo },
    { id: "roles", label: "Roles", icon: Tag, show: true },
  ];

  return (
    <>
      <PageHeader title="Users & Roles" sub="Login accounts, new employees and job roles" />
      <div className="card p-1.5 mb-6 inline-flex gap-1 flex-wrap">
        {tabs.filter(t => t.show).map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition ${tab === t.id ? "btn" : "text-muted hover:text-fg"}`}>
            <t.icon size={16} />{t.label}
          </button>
        ))}
      </div>
      {tab === "users" && <UsersTab />}
      {tab === "employee" && ceo && <AddEmployeeTab />}
      {tab === "roles" && <RolesTab />}
    </>
  );
}

// ---------------- Users (login accounts) ----------------
type UserForm = { _id?: string; name: string; email: string; password: string; role: Role; employee: string; company: string; active: boolean };
const blankUser: UserForm = { name: "", email: "", password: "", role: "employee", employee: "", company: "", active: true };

function UsersTab() {
  const { user } = useAuth();
  const { data, error, reload } = useApi<Account[]>("/users");
  const { data: emps } = useApi<Employee[]>("/employees");
  const [form, setForm] = useState<UserForm | null>(null);
  const roles = (Object.keys(ROLE_LABEL) as Role[]).filter(r => user?.role === "ceo" || r !== "ceo");

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const { _id, password, ...rest } = form;
    if (!_id && password.length < 6) return alert("Password must be at least 6 characters");
    const body = { ...rest, employee: rest.role === "employee" || rest.role === "admin" ? rest.employee || undefined : undefined, ...(password ? { password } : {}) };
    act(_id ? api(`/users/${_id}`, "PUT", body) : api("/users", "POST", body), () => { setForm(null); reload(); });
  };
  const changeRole = (u: Account, role: Role) => act(api(`/users/${u._id}/role`, "PATCH", { role }), reload);

  return (
    <>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
        {(Object.keys(ROLE_LABEL) as Role[]).map(r => {
          const I = ICONS[r];
          return (
            <div key={r} className="card-3d p-5">
              <div className="flex items-center gap-3 mb-3">
                <span className={`icon-3d ${I.tone} w-11 h-11`}><I.icon size={20} /></span>
                <div><p className="font-semibold">{ROLE_LABEL[r]}</p><p className="text-xs text-muted">{data?.filter(u => u.role === r).length ?? 0} accounts</p></div>
              </div>
              <ul className="text-xs text-muted space-y-1 list-disc pl-4">{PRIVILEGES[r].map(p => <li key={p}>{p}</li>)}</ul>
            </div>
          );
        })}
      </div>

      <Card title="Login accounts" action={<button className="btn flex items-center gap-2" onClick={() => setForm(blankUser)}><Plus size={16} />Add User</button>} className="!p-0 [&>div:first-child]:p-5 [&>div:first-child]:mb-0">
        <Loader error={error} ready={!!data}>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Linked to</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {data?.map(u => {
                  const editable = (user?.role === "ceo" || u.role !== "ceo") && u._id !== user?._id;
                  return (
                    <tr key={u._id}>
                      <td><div className="flex items-center gap-3"><Avatar name={u.name} photo={u.employee?.photo} size={34} />{u.name}</div></td>
                      <td className="text-muted">{u.email}</td>
                      <td>{editable ? (
                        <select className="input !py-1 !w-auto" value={u.role} onChange={e => changeRole(u, e.target.value as Role)}>
                          {roles.map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                        </select>
                      ) : <Badge tone={statusTone(u.role)}>{ROLE_LABEL[u.role]}</Badge>}</td>
                      <td className="text-muted">{u.employee?.name ?? u.company ?? "—"}</td>
                      <td><Badge tone={u.active ? "green" : "red"}>{u.active ? "Active" : "Disabled"}</Badge></td>
                      <td>{(user?.role === "ceo" || u.role !== "ceo") && <div className="flex gap-3">
                        <button title="Edit" onClick={() => setForm({ ...blankUser, name: u.name, email: u.email, role: u.role, active: u.active, _id: u._id, company: u.company ?? "", employee: u.employee?._id ?? "" })} className="text-muted hover:text-brand2"><Pencil size={16} /></button>
                        {u._id !== user?._id && <button title="Delete" onClick={() => confirm(`Delete login for ${u.name}?`) && act(api(`/users/${u._id}`, "DELETE"), reload)} className="text-muted hover:text-rose-500"><Trash2 size={16} /></button>}
                      </div>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Loader>
      </Card>

      {form && (
        <Modal title={form._id ? "Edit User" : "Add User"} onClose={() => setForm(null)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Role"><select className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value as Role })}>{roles.map(r => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></Field>
            {(form.role === "employee" || form.role === "admin") && (
              <Field label={form.role === "employee" ? "Employee profile *" : "Employee profile (optional)"}>
                <select required={form.role === "employee"} className="input" value={form.employee} onChange={e => {
                  const emp = emps?.find(x => x._id === e.target.value);
                  setForm({ ...form, employee: e.target.value, name: form.name || emp?.name || "", email: form.email || emp?.email || "" });
                }}>
                  <option value="">Select…</option>
                  {emps?.map(e => <option key={e._id} value={e._id}>{e.name} ({e.empId})</option>)}
                </select>
              </Field>
            )}
            {form.role === "client" && <Field label="Client company"><input className="input" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></Field>}
            <Field label="Display name *"><input required className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Login email *"><input required type="email" className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label={form._id ? "New password (leave empty to keep)" : "Password * (min 6)"}><input type="password" minLength={6} required={!form._id} className="input" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} />Account active</label>
            <button className="btn w-full">Save</button>
          </form>
        </Modal>
      )}
    </>
  );
}

// ---------------- Add Employee (CEO only) ----------------
function AddEmployeeTab() {
  const { data: emps, reload } = useApi<Employee[]>("/employees");
  const [open, setOpen] = useState<null | "login" | "plain">(null);
  const recent = [...(emps ?? [])].reverse().slice(0, 6);

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="space-y-6">
        <button onClick={() => setOpen("login")} className="card-3d p-6 w-full text-left">
          <span className="icon-3d emerald w-12 h-12 mb-4"><KeyRound size={22} /></span>
          <p className="font-semibold text-lg">Employee + login</p>
          <p className="text-sm text-muted mt-1">Create the profile (photo, contact, bank, salary) and their login email & password together.</p>
        </button>
        <button onClick={() => setOpen("plain")} className="card-3d p-6 w-full text-left">
          <span className="icon-3d w-12 h-12 mb-4"><UserPlus size={22} /></span>
          <p className="font-semibold text-lg">Employee only</p>
          <p className="text-sm text-muted mt-1">Create the profile now; add a login later from the Users tab.</p>
        </button>
        <p className="text-xs text-muted">Only the CEO / Boss can add employees. HR can edit them from the Employee page.</p>
      </div>
      <Card title="Recently added" className="lg:col-span-2">
        <div className="space-y-3">
          {recent.map(e => (
            <div key={e._id} className="flex items-center gap-3 bg-panel2 rounded-xl p-3">
              <Avatar name={e.name} photo={e.photo} size={40} />
              <div className="flex-1 min-w-0"><p className="font-medium">{e.name}</p><p className="text-xs text-muted">{e.role || "—"} · {e.dept || "—"} · {e.empId}</p></div>
              <span className="text-sm">{money(e.salary)}</span>
            </div>
          ))}
          {!recent.length && <p className="text-sm text-muted">No employees yet.</p>}
        </div>
      </Card>
      {open && <EmployeeForm initial={blankEmployee} withLogin={open === "login"} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); reload(); }} />}
    </div>
  );
}

// ---------------- Roles (job roles / designations) ----------------
function RolesTab() {
  const { data, error, reload } = useApi<JobRole[]>("/roles");
  const { data: emps } = useApi<Employee[]>("/employees");
  const [form, setForm] = useState<Omit<JobRole, "_id"> & { _id?: string }>({ name: "", dept: "", description: "" });
  const depts = [...new Set([...(emps ?? []).map(e => e.dept), ...(data ?? []).map(r => r.dept)].filter(Boolean) as string[])].sort();
  const count = (name: string) => (emps ?? []).filter(e => e.role === name).length;
  // Designations used by employees but not saved as roles yet
  const unsaved = [...new Set((emps ?? []).map(e => e.role).filter(Boolean) as string[])].filter(r => !(data ?? []).some(x => x.name === r));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const { _id, ...body } = form;
    act(_id ? api(`/roles/${_id}`, "PUT", body) : api("/roles", "POST", body), () => { reload(); setForm({ name: "", dept: "", description: "" }); });
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <Card title={form._id ? "Edit Role" : "Add Custom Role"} className="h-fit">
        <form onSubmit={save} className="space-y-3">
          <Field label="Role name *"><input required className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Senior Accountant" /></Field>
          <Field label="Department">
            <input list="role-depts" className="input" value={form.dept} onChange={e => setForm({ ...form, dept: e.target.value })} placeholder="pick or type new" />
            <datalist id="role-depts">{depts.map(d => <option key={d} value={d} />)}</datalist>
          </Field>
          <Field label="Description"><textarea className="input h-20" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="flex gap-2">
            <button className="btn flex-1">{form._id ? "Save" : "Add Role"}</button>
            {form._id && <button type="button" className="btn-ghost" onClick={() => setForm({ name: "", dept: "", description: "" })}>Cancel</button>}
          </div>
          <p className="text-xs text-muted">Roles appear in the Designation dropdown of the employee form.</p>
        </form>
      </Card>

      <div className="lg:col-span-2 space-y-6">
        <Loader error={error} ready={!!data}>
          <div className="grid sm:grid-cols-2 gap-4">
            {data?.map(r => (
              <div key={r._id} className="card-3d p-4 flex gap-3 group">
                <span className="icon-3d sky w-10 h-10"><Tag size={16} /></span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-xs text-muted">{r.dept || "No department"} · {count(r.name)} employee(s)</p>
                  {r.description && <p className="text-xs text-muted mt-1 line-clamp-2">{r.description}</p>}
                </div>
                <div className="flex flex-col gap-2 opacity-60 group-hover:opacity-100">
                  <button title="Edit" onClick={() => setForm({ _id: r._id, name: r.name, dept: r.dept ?? "", description: r.description ?? "" })} className="text-muted hover:text-brand2"><Pencil size={15} /></button>
                  <button title="Delete" onClick={() => confirm(`Delete role "${r.name}"? Employees keep their current designation.`) && act(api(`/roles/${r._id}`, "DELETE"), reload)} className="text-muted hover:text-rose-500"><Trash2 size={15} /></button>
                </div>
              </div>
            ))}
            {!data?.length && <p className="text-sm text-muted">No custom roles yet. Add one on the left.</p>}
          </div>
        </Loader>
        {!!unsaved.length && (
          <Card title="In use but not saved as roles">
            <div className="flex gap-2 flex-wrap">
              {unsaved.map(r => <button key={r} className="btn-ghost flex items-center gap-1" onClick={() => setForm({ name: r, dept: emps?.find(e => e.role === r)?.dept ?? "", description: "" })}><Plus size={12} />{r}</button>)}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
