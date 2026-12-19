"use client";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { LogOut, Menu, Monitor, Moon, Pencil, Sun, X } from "lucide-react";
import MyAccountModal from "./MyAccountModal";
import { useAuth, useTheme, type ThemeChoice } from "./Providers";
import { NAV, ROLE_LABEL } from "@/lib/roles";
import { Avatar } from "./ui";

const THEMES: { v: ThemeChoice; icon: typeof Sun; label: string }[] = [
  { v: "light", icon: Sun, label: "Light" }, { v: "dark", icon: Moon, label: "Dark" }, { v: "system", icon: Monitor, label: "System" },
];

export function ThemeSwitch() {
  const { choice, setChoice } = useTheme();
  return (
    <div className="flex bg-panel2 border border-line rounded-xl p-1 gap-1" role="radiogroup" aria-label="Theme">
      {THEMES.map(({ v, icon: I, label }) => (
        <button key={v} title={label} role="radio" aria-checked={choice === v} onClick={() => setChoice(v)}
          className={`p-1.5 rounded-lg transition ${choice === v ? "btn !p-1.5" : "text-muted hover:text-fg"}`}><I size={16} /></button>
      ))}
    </div>
  );
}

export default function Topbar() {
  const { user, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const [edit, setEdit] = useState(false);
  const path = usePathname();
  if (!user) return null;
  const photo = user.photo || user.employee?.photo;

  return (
    <>
      <header className="h-16 border-b border-line flex items-center justify-between px-4 md:px-6 sticky top-0 bg-bg/80 backdrop-blur-md z-10">
        <div className="flex items-center gap-3">
          <button className="md:hidden" onClick={() => setMenu(true)}><Menu /></button>
          <Link href="/" className="flex items-center gap-2">
            <span className="icon-3d w-9 h-9 font-black text-lg">H</span>
            <span className="text-xl font-bold tracking-tight">HR<span className="text-brand2">MS</span></span>
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <ThemeSwitch />
          <button title="Edit my profile" onClick={() => setEdit(true)} className="group flex items-center gap-2 pl-3 border-l border-line text-left">
            <span className="relative">
              {photo ? <img src={photo} alt="" className="w-9 h-9 rounded-full object-cover ring-2 ring-brand2/40" /> : <Avatar name={user.name} size={36} />}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-brand2 text-white grid place-items-center ring-2 ring-bg"><Pencil size={9} /></span>
            </span>
            <span className="leading-tight hidden sm:block">
              <span className="block text-sm font-medium group-hover:text-brand2 transition">{user.name}</span>
              <span className="block text-[11px] text-muted">{ROLE_LABEL[user.role]}</span>
            </span>
          </button>
          <button title="Edit my profile" onClick={() => setEdit(true)} className="btn-ghost !p-2 hidden sm:block"><Pencil size={16} /></button>
          <button title="Log out" onClick={logout} className="btn-ghost !p-2"><LogOut size={16} /></button>
        </div>
      </header>
      {edit && <MyAccountModal onClose={() => setEdit(false)} />}

      {menu && (
        <div className="fixed inset-0 bg-black/50 z-30 md:hidden" onClick={() => setMenu(false)}>
          <div className="card w-64 h-full rounded-none p-4" onClick={e => e.stopPropagation()}>
            <button className="mb-4" onClick={() => setMenu(false)}><X /></button>
            {NAV.filter(n => n.roles.includes(user.role)).map(({ href, label, icon: I }) => (
              <Link key={href} href={href} onClick={() => setMenu(false)} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm ${path === href ? "btn" : "text-muted"}`}><I size={18} />{label}</Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
