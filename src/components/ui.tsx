import type { LucideIcon } from "lucide-react";
import { X } from "lucide-react";
import PageLoader from "./PageLoader";

export function PageHeader({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
        {sub && <p className="text-sm text-muted mt-1">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "", hint }: { label: string; value: string | number; icon: LucideIcon; tone?: "" | "rose" | "amber" | "emerald" | "sky"; hint?: string }) {
  return (
    <div className="card-3d p-5 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="text-3xl font-bold mt-1 truncate">{value}</p>
        {hint && <p className="text-xs text-muted mt-1">{hint}</p>}
      </div>
      <div className={`icon-3d w-14 h-14 ${tone}`}><Icon size={26} /></div>
    </div>
  );
}

const TONES: Record<string, string> = {
  green: "bg-emerald-500/15 text-emerald-500",
  red: "bg-rose-500/15 text-rose-500",
  yellow: "bg-amber-500/15 text-amber-500",
  blue: "bg-indigo-500/15 text-indigo-500 dark:text-indigo-300",
  gray: "bg-gray-500/15 text-muted",
};
export function Badge({ children, tone = "gray" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`text-xs px-2 py-0.5 rounded-md font-medium whitespace-nowrap ${TONES[tone] ?? TONES.gray}`}>{children}</span>;
}

export const statusTone = (s: string) =>
  ({ Active: "green", Approved: "green", Present: "green", Paid: "green", Offer: "green", Hired: "green", "To Do": "green",
     Pending: "yellow", Late: "yellow", Interview: "yellow", "On Leave": "blue", Screening: "blue", Meeting: "blue",
     Rejected: "red", Absent: "red", Inactive: "red", Unpaid: "red", Holiday: "red",
     ceo: "red", admin: "blue", employee: "green", client: "yellow" } as Record<string, string>)[s] ?? "gray";

export function Card({ title, action, children, className = "" }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={`card p-5 ${className}`}>
      {title && <div className="flex items-center justify-between mb-4 gap-2"><h3 className="font-semibold">{title}</h3>{action}</div>}
      {children}
    </div>
  );
}

/** Photo if available, else coloured initials. */
export function Avatar({ name = "?", photo, size = 32 }: { name?: string; photo?: string; size?: number }) {
  const style = { width: size, height: size };
  if (photo) return <img src={photo} alt={name} style={style} className="rounded-full object-cover shrink-0 ring-2 ring-white/10 shadow-md" />;
  const colors = ["from-indigo-400 to-indigo-700", "from-rose-400 to-rose-700", "from-emerald-400 to-emerald-700", "from-amber-400 to-amber-700", "from-sky-400 to-sky-700", "from-violet-400 to-violet-700"];
  const c = colors[name.charCodeAt(0) % colors.length];
  return <div style={{ ...style, fontSize: size * 0.36 }} className={`rounded-full bg-gradient-to-br ${c} text-white grid place-items-center font-semibold shrink-0 shadow-md`}>{name.split(" ").map(s => s[0]).join("").slice(0, 2)}</div>;
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm grid place-items-center z-40 p-4" onClick={onClose}>
      <div className={`card p-6 w-full ${wide ? "max-w-2xl" : "max-w-md"} max-h-[90vh] overflow-y-auto`} onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4"><h3 className="font-semibold text-lg">{title}</h3><button onClick={onClose}><X size={18} /></button></div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm"><span className="text-muted">{label}</span><div className="mt-1">{children}</div></label>;
}

/** Shows error or loading; renders children only when data is ready. */
export function Loader({ error, ready, children }: { error: string; ready: boolean; children: React.ReactNode }) {
  if (error) return <div className="card p-6 text-rose-500 text-sm">⚠ {error}</div>;
  if (!ready) return <PageLoader />;
  return <>{children}</>;
}

export const money = (n = 0) => "BDT " + Math.round(n).toLocaleString("en-IN");
export const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "-";
export const fmtTime = (d?: string) => d ? new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "-";
export const todayISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
export const thisMonth = () => todayISO().slice(0, 7);
