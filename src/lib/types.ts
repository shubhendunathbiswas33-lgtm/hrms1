import type { Role } from "./roles";

export type Bank = { name?: string; account?: string; branch?: string };
export type Contact = { name?: string; relation?: string; phone?: string };
export type Employee = {
  _id: string; empId: string; name: string; photo?: string; gender?: string; dept?: string; role?: string;
  email?: string; phone?: string; address?: string; emergencyContact?: Contact;
  dob?: string; joined?: string; salary: number; status: "Active" | "On Leave" | "Inactive"; bank?: Bank;
};
export type Ref = Pick<Employee, "_id" | "name" | "role" | "empId" | "photo"> | null;
export type Notice = { _id: string; title: string; body?: string; tag: string; createdAt: string };
export type Rating = { _id: string; employee: Ref; reviewer?: string; score: number; period?: string; comment?: string; createdAt: string };
export type Attendance = { _id: string; employee: Ref; date: string; checkIn?: string; checkOut?: string; status: string };
export type Leave = { _id: string; employee: Ref; type: string; from: string; to: string; days: number; reason?: string; status: string };
export type Payroll = {
  _id: string; employee: Ref; month: string; gross: number; net: number; status: "Paid" | "Unpaid";
  earnings: Record<string, number>; deductions: Record<string, number>; paidAt?: string;
};
export type Wage = { _id: string; workerName: string; month?: string; rate: number; days: number; hours: number; otHours: number; otMultiplier: number; regular: number; otPay: number; total: number };
export type Candidate = { _id: string; name: string; email?: string; phone?: string; position?: string; stage: string; score?: number; createdAt: string };
export type Event = { _id: string; title: string; date: string; start?: string; end?: string; tag: string };
export type Settings = {
  company: string; email?: string; currency: string; officeStart: string; officeEnd: string;
  graceMinutes: number; weekend: string; notify: boolean; autoPayslip: boolean;
};
export type Account = { _id: string; name: string; email: string; role: Role; company?: string; active: boolean; employee?: Ref };
export type Dashboard = {
  totalEmployees: number; onLeave: number; holidays: number; notices: Notice[];
  byDept: { _id: string | null; count: number }[];
  recruitment: { _id: string; count: number }[];
  byDesignation: { _id: string | null; count: number }[];
  today: { present: number; late: number; onLeave: number; absent: number };
  // staff only
  performance?: { _id: string; name: string; avg: number; count: number }[];
  salary?: { paid: number; unpaid: number; paidCount: number; unpaidCount: number };
  users?: Record<string, number>;
  pendingCount?: number; pendingLeaves?: Leave[];
  payrollByMonth?: { _id: string; total: number }[];
  birthdays?: { _id: string; name: string; role?: string; photo?: string; date: string; inDays: number }[];
};
export type EmpStat = { _id: string; name: string; empId: string; dept?: string; photo?: string; salary: number; present: number; late: number; absent: number; hours: number; leaveDays: number };
export type Overview = { employee: Employee; attendance: Attendance[]; payroll: Payroll[]; leaves: Leave[]; ratings: Rating[]; account: { email: string; role: Role; active: boolean } | null };
