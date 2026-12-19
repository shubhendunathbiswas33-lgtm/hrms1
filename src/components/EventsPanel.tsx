"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { api, act, useApi } from "@/lib/api";
import type { Event } from "@/lib/types";
import { Badge, Field, Modal, statusTone, todayISO } from "./ui";

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

/** Week strip calendar + events of the selected day + Add Event (like the reference design). */
export default function EventsPanel({ canEdit = true }: { canEdit?: boolean }) {
  const [selected, setSelected] = useState(todayISO());
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", date: todayISO(), start: "09:00", end: "10:00", tag: "Meeting" });
  const { data: events, reload } = useApi<Event[]>("/events");

  const sel = new Date(selected + "T00:00");
  const weekStart = new Date(sel); weekStart.setDate(sel.getDate() - sel.getDay());
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(weekStart); d.setDate(d.getDate() + i); return d; });
  const shift = (days: number) => { const d = new Date(sel); d.setDate(d.getDate() + days); setSelected(iso(d)); };
  const dayEvents = (events ?? []).filter(e => e.date === selected);
  const hasEvent = (d: string) => (events ?? []).some(e => e.date === d);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    act(api("/events", "POST", form), () => { reload(); setOpen(false); setSelected(form.date); setForm({ ...form, title: "" }); });
  };

  return (
    <div className="card p-4">
      {canEdit && <button className="btn w-full flex items-center justify-center gap-2 mb-4" onClick={() => { setForm({ ...form, date: selected }); setOpen(true); }}>Add Event <Plus size={16} /></button>}
      <div className="flex items-center justify-between mb-3">
        <button className="p-2 rounded-lg bg-panel2 hover:bg-line" onClick={() => shift(-7)}><ChevronLeft size={16} /></button>
        <p className="font-semibold">{sel.toLocaleDateString("en-US", { month: "short", year: "numeric" })}</p>
        <button className="p-2 rounded-lg bg-panel2 hover:bg-line" onClick={() => shift(7)}><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 text-center text-xs gap-1 pb-3 border-b border-line">
        {week.map((d, i) => {
          const key = iso(d), active = key === selected, weekend = i === 5 || i === 6;
          return (
            <button key={key} onClick={() => setSelected(key)} className={`rounded-full py-2 ${active ? "bg-panel2 ring-1 ring-brand2" : "hover:bg-panel2"}`}>
              <p className={active ? "text-brand2" : "text-muted"}>{DAYS[i]}</p>
              <p className={`text-sm mt-1 ${weekend ? "text-rose-400" : ""}`}>{d.getDate()}</p>
              <span className={`block mx-auto mt-1 w-1 h-1 rounded-full ${hasEvent(key) ? "bg-brand2" : ""}`} />
            </button>
          );
        })}
      </div>
      <div className="space-y-3 mt-3">
        {dayEvents.map(ev => (
          <div key={ev._id} className="bg-panel2 rounded-lg p-3 group">
            <div className="flex justify-between gap-2"><p className="text-sm font-medium">{ev.title}</p><Badge tone={statusTone(ev.tag)}>{ev.tag}</Badge></div>
            <div className="flex justify-between items-center mt-1">
              <p className="text-xs text-muted">{ev.start ? `${ev.start} - ${ev.end ?? ""}` : "All day"}</p>
              {canEdit && <button onClick={() => act(api(`/events/${ev._id}`, "DELETE"), reload)} className="text-muted hover:text-rose-400 opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>}
            </div>
          </div>
        ))}
        {!dayEvents.length && <p className="text-xs text-muted text-center py-4">No events on this day</p>}
      </div>

      {open && (
        <Modal title="Add Event" onClose={() => setOpen(false)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Title"><input required className="input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Date"><input required type="date" className="input" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Start"><input type="time" className="input" value={form.start} onChange={e => setForm({ ...form, start: e.target.value })} /></Field>
              <Field label="End"><input type="time" className="input" value={form.end} onChange={e => setForm({ ...form, end: e.target.value })} /></Field>
            </div>
            <Field label="Type"><select className="input" value={form.tag} onChange={e => setForm({ ...form, tag: e.target.value })}>{["Meeting", "Interview", "To Do", "Holiday"].map(t => <option key={t}>{t}</option>)}</select></Field>
            <button className="btn w-full">Save Event</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
