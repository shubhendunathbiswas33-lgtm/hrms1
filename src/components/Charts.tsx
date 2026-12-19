"use client";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { useTheme } from "./Providers";

export const PALETTE = ["#6366f1", "#f43f5e", "#06b6d4", "#f59e0b", "#8b5cf6", "#10b981", "#f97316", "#3b82f6"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthLabel = (ym: string) => MONTHS[+ym.slice(5, 7) - 1] ?? ym;

function useChartTheme() {
  const { resolved } = useTheme();
  const dark = resolved === "dark";
  return {
    grid: dark ? "#262a5c" : "#e1e4f3", axis: dark ? "#8d91c0" : "#646a92", text: dark ? "#e8e9f8" : "#171a3a",
    tip: {
      contentStyle: { background: dark ? "#171a45" : "#ffffff", border: `1px solid ${dark ? "#262a5c" : "#dde1f3"}`, borderRadius: 12, boxShadow: "0 12px 30px -10px #0006" },
      labelStyle: { color: dark ? "#e8e9f8" : "#171a3a", fontWeight: 600 }, itemStyle: { color: dark ? "#e8e9f8" : "#171a3a" },
    },
  };
}

// Mix a hex colour toward black (amt<0) or white (amt>0)
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** 3D bar: front face with gradient, darker right side, lighter top. */
type ShapeProps = { x?: number; y?: number; width?: number; height?: number; fill?: string };
function Bar3DShape({ x = 0, y = 0, width = 0, height = 0, fill = "#6366f1" }: ShapeProps) {
  if (height <= 0 || width <= 0) return null;
  const d = Math.min(10, width * 0.35); // depth
  const w = width - d;
  const id = `g${fill.replace(/[^a-z0-9]/gi, "")}`;
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={shade(fill, 0.25)} />
          <stop offset="100%" stopColor={fill} />
        </linearGradient>
      </defs>
      <path d={`M${x + w},${y} l${d},${-d} v${height} l${-d},${d} z`} fill={shade(fill, -0.4)} />
      <path d={`M${x},${y} l${d},${-d} h${w} l${-d},${d} z`} fill={shade(fill, 0.45)} />
      <rect x={x} y={y} width={w} height={height} fill={`url(#${id})`} />
    </g>
  );
}

const Empty = () => (
  <div className="h-full flex flex-col items-center justify-center gap-3 text-sm text-muted">
    <div className="flex items-end gap-1.5 opacity-40">{[18, 34, 26, 44, 30].map((h, i) => <span key={i} className="w-4 rounded-t bg-gradient-to-t from-brand to-brand2" style={{ height: h }} />)}</div>
    No data yet
  </div>
);

/** Professional 3D bar chart. `bars` = series; `stacked` puts them on top of each other. */
export function Bar3D({ data, x, bars, height = 300, stacked, money, layout = "horizontal" }: {
  data: Record<string, string | number>[]; x: string; bars: { key: string; color: string; label?: string }[];
  height?: number; stacked?: boolean; money?: boolean; layout?: "horizontal" | "vertical";
}) {
  const t = useChartTheme();
  const fmt = (v: number) => money ? (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`) : String(v);
  if (!data.length) return <div style={{ height }}><Empty /></div>;
  const vertical = layout === "vertical";
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <BarChart data={data} layout={vertical ? "vertical" : "horizontal"} margin={{ top: 16, right: 16, left: vertical ? 10 : 0, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid stroke={t.grid} strokeDasharray="4 4" vertical={vertical} horizontal={!vertical} />
          {vertical ? <>
            <XAxis type="number" stroke={t.axis} fontSize={12} tickFormatter={fmt} />
            <YAxis type="category" dataKey={x} stroke={t.axis} fontSize={12} width={110} />
          </> : <>
            <XAxis dataKey={x} stroke={t.axis} fontSize={12} interval={0} angle={data.length > 8 ? -25 : 0} textAnchor={data.length > 8 ? "end" : "middle"} height={data.length > 8 ? 55 : 30} />
            <YAxis stroke={t.axis} fontSize={12} tickFormatter={fmt} allowDecimals={false} />
          </>}
          <Tooltip {...t.tip} cursor={{ fill: t.grid, opacity: 0.4 }} formatter={(v, n) => [money ? "BDT " + Number(v).toLocaleString("en-IN") : v, n]} />
          {bars.length > 1 && <Legend wrapperStyle={{ fontSize: 12, color: t.text }} iconType="circle" />}
          {bars.map(b => (
            <Bar key={b.key} dataKey={b.key} name={b.label ?? b.key} fill={b.color} stackId={stacked ? "s" : undefined}
              shape={vertical ? undefined : (p: ShapeProps) => <Bar3DShape {...p} fill={b.color} />} radius={vertical ? [0, 6, 6, 0] : undefined} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Area chart with glow, for money over time. */
export function PayrollChart({ data, height = 290 }: { data: { _id: string; total: number }[]; height?: number }) {
  const t = useChartTheme();
  const rows = data.map(d => ({ m: monthLabel(d._id), v: d.total }));
  if (!rows.length) return <div style={{ height }}><Empty /></div>;
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <AreaChart data={rows} margin={{ left: 10, right: 10, top: 10 }}>
          <defs>
            <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.55} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
            </linearGradient>
            <filter id="glow"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#6366f1" floodOpacity="0.55" /></filter>
          </defs>
          <CartesianGrid stroke={t.grid} strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="m" stroke={t.axis} fontSize={12} />
          <YAxis stroke={t.axis} fontSize={12} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
          <Tooltip {...t.tip} formatter={v => ["BDT " + Number(v).toLocaleString("en-IN"), "Net payroll"]} />
          <Area type="monotone" dataKey="v" stroke="#818cf8" strokeWidth={3} fill="url(#pg)" filter="url(#glow)" dot={{ r: 4, fill: "#fff", stroke: "#6366f1", strokeWidth: 2 }} activeDot={{ r: 7 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Donut with an extruded 3D edge (darker copies stacked underneath). */
export function DonutChart({ data, height = 270, pie }: { data: { name: string; value: number }[]; height?: number; pie?: boolean }) {
  const inner = pie ? "0%" : "45%";
  const t = useChartTheme();
  if (!data.length) return <div style={{ height }}><Empty /></div>;
  const total = data.reduce((s, d) => s + d.value, 0);
  const DEPTH = 10;
  return (
    <div style={{ height }} className="relative">
      <ResponsiveContainer>
        <PieChart>
          {Array.from({ length: DEPTH }, (_, i) => (
            <Pie key={i} data={data} dataKey="value" cx="40%" cy={`${48 + (DEPTH - i) * 0.6}%`} innerRadius={inner} outerRadius="75%" paddingAngle={2} stroke="none" isAnimationActive={false} legendType="none">
              {data.map((d, j) => <Cell key={d.name} fill={shade(PALETTE[j % PALETTE.length], -0.45)} />)}
            </Pie>
          ))}
          <Pie data={data} dataKey="value" nameKey="name" cx="40%" cy="48%" innerRadius={inner} outerRadius="75%" paddingAngle={2} stroke="none">
            {data.map((d, j) => <Cell key={d.name} fill={PALETTE[j % PALETTE.length]} />)}
          </Pie>
          <Tooltip {...t.tip} />
          <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" wrapperStyle={{ fontSize: 12, color: t.text }} />
        </PieChart>
      </ResponsiveContainer>
      {!pie && <div className="absolute pointer-events-none text-center" style={{ left: "40%", top: "48%", transform: "translate(-50%,-50%)" }}>
        <p className="text-2xl font-bold">{total}</p><p className="text-[11px] text-muted">Total</p>
      </div>}
    </div>
  );
}
