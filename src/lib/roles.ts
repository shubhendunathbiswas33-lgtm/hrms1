import {
  LayoutDashboard, Megaphone, Users, Star, CalendarCheck, CalendarOff, Landmark, Wallet, Calculator,
  FileBarChart, Briefcase, Settings, UserCircle, ShieldCheck, type LucideIcon,
} from "lucide-react";

export type Role = "ceo" | "admin" | "employee" | "client";
export const ROLE_LABEL: Record<Role, string> = { ceo: "CEO / Boss", admin: "Company (HR / Admin)", employee: "User (Employee)", client: "Client" };
export const STAFF: Role[] = ["ceo", "admin"];
export const isStaff = (r?: Role) => !!r && STAFF.includes(r);

export const NAV: { href: string; label: string; icon: LucideIcon; roles: Role[] }[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, roles: ["ceo", "admin", "employee", "client"] },
  { href: "/profile", label: "My Profile", icon: UserCircle, roles: ["employee"] },
  { href: "/notice-board", label: "Notice Board", icon: Megaphone, roles: ["ceo", "admin", "employee", "client"] },
  { href: "/employee", label: "Employee", icon: Users, roles: ["ceo", "admin"] },
  { href: "/ratings", label: "Ratings & Feedbacks", icon: Star, roles: ["ceo", "admin", "employee"] },
  { href: "/attendance", label: "Attendance", icon: CalendarCheck, roles: ["ceo", "admin", "employee"] },
  { href: "/leave", label: "Leave", icon: CalendarOff, roles: ["ceo", "admin", "employee"] },
  { href: "/bank", label: "Bank", icon: Landmark, roles: ["ceo", "admin"] },
  { href: "/salary", label: "Salary Management", icon: Wallet, roles: ["ceo", "admin", "employee"] },
  { href: "/wage", label: "Wage Management", icon: Calculator, roles: ["ceo", "admin"] },
  { href: "/report", label: "Report", icon: FileBarChart, roles: ["ceo", "admin", "client"] },
  { href: "/recruitment", label: "Recruitment", icon: Briefcase, roles: ["ceo", "admin", "client"] },
  { href: "/users", label: "Users & Roles", icon: ShieldCheck, roles: ["ceo", "admin"] },
  { href: "/settings", label: "Settings", icon: Settings, roles: ["ceo"] },
];

/** Can this role open this path? */
export function canOpen(role: Role, path: string) {
  const item = [...NAV].sort((a, b) => b.href.length - a.href.length)
    .find(n => n.href === "/" ? path === "/" : path === n.href || path.startsWith(n.href + "/"));
  return !item || item.roles.includes(role);
}

/** What each role may do — shown on the Users page. */
export const PRIVILEGES: Record<Role, string[]> = {
  ceo: ["Everything in the system", "Only role that can add or remove employees", "Create / remove CEO, HR and other accounts", "Change system settings", "Approve leave, run payroll, manage employees"],
  admin: ["View and edit employees (cannot add or remove)", "Manage bank details and attendance", "Approve / reject leave", "Generate and pay salary, wages", "Recruitment, notices, events, reports", "Create HR, employee and client accounts (not CEO)"],
  employee: ["See own dashboard and profile", "Update own photo and contact details", "Check in / check out", "Apply for leave, see own payslips and ratings", "Read notices and events"],
  client: ["See company overview dashboard", "Read notices and events", "View reports and recruitment pipeline (read-only)"],
};
