"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, ROLE_LABEL } from "@/lib/roles";
import { useAuth } from "./Providers";

export default function Sidebar() {
  const path = usePathname();
  const { user } = useAuth();
  if (!user) return null;
  const items = NAV.filter(n => n.roles.includes(user.role));
  return (
    <aside className="w-64 shrink-0 min-h-[calc(100vh-64px)] p-4 sticky top-16 self-start hidden md:block">
      <div className="card p-3">
        <p className="text-[11px] text-muted mb-2 px-2 tracking-widest">MENU · {ROLE_LABEL[user.role].toUpperCase()}</p>
        <nav className="space-y-1">
          {items.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition ${active ? "btn !px-3" : "text-muted hover:text-fg hover:bg-panel2"}`}>
                <Icon size={18} /> {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
