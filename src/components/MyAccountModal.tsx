"use client";
import { useState } from "react";
import { KeyRound, Mail, Phone, User as UserIcon } from "lucide-react";
import { api } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/roles";
import { useAuth } from "./Providers";
import { Badge, Field, Modal, statusTone } from "./ui";
import { PhotoPicker } from "./EmployeeForm";

/** Lets any logged-in user edit their own name, email, phone, photo and password. */
export default function MyAccountModal({ onClose }: { onClose: () => void }) {
  const { user, refresh } = useAuth();
  const [f, setF] = useState({ name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "", photo: user?.photo ?? user?.employee?.photo ?? "" });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true); setMsg(null);
    try { await fn(); setMsg({ ok: true, text: ok }); refresh(); }
    catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    finally { setBusy(false); }
  };

  const saveProfile = (e: React.FormEvent) => { e.preventDefault(); run(() => api("/auth/me", "PUT", f), "Profile updated"); };
  const savePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) return setMsg({ ok: false, text: "New passwords do not match" });
    run(() => api("/auth/password", "PUT", { current: pw.current, next: pw.next }), "Password changed").then(() => setPw({ current: "", next: "", confirm: "" }));
  };

  return (
    <Modal title="Edit my profile" onClose={onClose}>
      <form onSubmit={saveProfile} className="space-y-3">
        <PhotoPicker name={f.name} photo={f.photo} onChange={p => setF({ ...f, photo: p })} />
        <p className="text-xs text-muted">Role: <Badge tone={statusTone(user.role)}>{ROLE_LABEL[user.role]}</Badge> (only the CEO can change roles)</p>
        <Field label="Full name"><div className="relative"><UserIcon size={15} className="absolute left-3 top-2.5 text-muted" />
          <input required className="input pl-9" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></div></Field>
        <Field label="Email (used to log in)"><div className="relative"><Mail size={15} className="absolute left-3 top-2.5 text-muted" />
          <input required type="email" className="input pl-9" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div></Field>
        <Field label="Phone number"><div className="relative"><Phone size={15} className="absolute left-3 top-2.5 text-muted" />
          <input className="input pl-9" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="01XXX-XXXXXX" /></div></Field>
        <button disabled={busy} className="btn w-full">Save profile</button>
      </form>

      <form onSubmit={savePassword} className="space-y-3 mt-6 pt-5 border-t border-line">
        <p className="font-medium flex items-center gap-2"><KeyRound size={15} />Change password</p>
        <Field label="Current password"><input required type="password" autoComplete="current-password" className="input" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} /></Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="New (min 6)"><input required minLength={6} type="password" autoComplete="new-password" className="input" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} /></Field>
          <Field label="Confirm"><input required minLength={6} type="password" autoComplete="new-password" className="input" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} /></Field>
        </div>
        <button disabled={busy} className="btn-ghost w-full !py-2">Change password</button>
      </form>

      {msg && <p className={`text-sm mt-4 rounded-lg px-3 py-2 ${msg.ok ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"}`}>{msg.text}</p>}
    </Modal>
  );
}
