"use client";
import { useRef, useState } from "react";
import { Download, FileSpreadsheet, Printer, X } from "lucide-react";
import { useApi } from "@/lib/api";
import type { Payroll, Settings } from "@/lib/types";
import { fmtDate } from "@/components/ui";

const label = (k: string) => k.replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase()).trim();
// "2026-12" -> "December 2026"
const monthLabel = (ym: string) => {
  const d = new Date(`${ym}-01T00:00:00`);
  return isNaN(+d) ? ym : d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
};
const amt = (n: number) => Math.round(n || 0).toLocaleString("en-IN");

// 12345 -> "Twelve Thousand Three Hundred Forty Five", using the lakh/crore system used in Bangladesh
function inWords(n: number): string {
  n = Math.round(Math.abs(n || 0));
  if (n === 0) return "Zero";
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (x: number) => x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]} ${ones[x % 10]}`.trim();
  const three = (x: number) => (x >= 100 ? `${ones[Math.floor(x / 100)]} Hundred ${two(x % 100)}` : two(x)).trim();
  const parts: string[] = [];
  const crore = Math.floor(n / 1e7); n %= 1e7;
  const lakh = Math.floor(n / 1e5); n %= 1e5;
  const thousand = Math.floor(n / 1e3); n %= 1e3;
  if (crore) parts.push(`${inWords(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (n) parts.push(three(n));
  return parts.join(" ");
}

const fileName = (p: Payroll, ext: string) => `Payslip-${(p.employee?.name ?? "employee").replace(/\s+/g, "_")}-${p.month}.${ext}`;

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Payslip as a printable document, with PDF / Excel download and Print. */
export default function Payslip({ p, onClose }: { p: Payroll; onClose: () => void }) {
  const { data: settings } = useApi<Settings>("/settings");
  const company = settings?.company || "HRMS";
  const doc = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<"" | "pdf" | "xlsx">("");
  const [err, setErr] = useState("");

  const earnings = Object.entries(p.earnings ?? {});
  const deductions = Object.entries(p.deductions ?? {});
  const totalDed = deductions.reduce((s, [, v]) => s + (v || 0), 0);
  const gross = p.gross || earnings.reduce((s, [, v]) => s + (v || 0), 0);
  const rows = Math.max(earnings.length, deductions.length);
  const slipNo = `PS-${p.month.replace("-", "")}-${(p.employee?.empId ?? p._id.slice(-4)).toUpperCase()}`;

  const downloadPdf = async () => {
    if (!doc.current) return;
    setBusy("pdf"); setErr("");
    doc.current.classList.add("ps-static"); // show the finished signature/stamp, not mid-animation
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
      const png = await toPng(doc.current, { pixelRatio: 2, backgroundColor: "#ffffff", cacheBust: true });
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const w = pdf.internal.pageSize.getWidth() - 20;
      const img = pdf.getImageProperties(png);
      pdf.addImage(png, "PNG", 10, 10, w, (img.height * w) / img.width);
      pdf.save(fileName(p, "pdf"));
    } catch (e) { setErr("Could not make the PDF: " + (e as Error).message); }
    finally { doc.current?.classList.remove("ps-static"); setBusy(""); }
  };

  const downloadExcel = async () => {
    setBusy("xlsx"); setErr("");
    try {
      const ExcelJS = (await import("exceljs")).default;
      const wb = new ExcelJS.Workbook();
      const ws = wb.addWorksheet("Payslip");
      ws.columns = [{ width: 26 }, { width: 16 }, { width: 4 }, { width: 26 }, { width: 16 }];
      const brand = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4338CA" } } as const;
      const soft = { type: "pattern", pattern: "solid", fgColor: { argb: "FFEEF0FB" } } as const;

      ws.mergeCells("A1:E1"); ws.getCell("A1").value = company;
      ws.getCell("A1").font = { bold: true, size: 18, color: { argb: "FFFFFFFF" } }; ws.getCell("A1").fill = brand;
      ws.mergeCells("A2:E2"); ws.getCell("A2").value = `Payslip for ${monthLabel(p.month)}`;
      ws.getCell("A2").font = { bold: true, size: 12, color: { argb: "FFFFFFFF" } }; ws.getCell("A2").fill = brand;
      ws.getRow(1).height = 28;

      const info: [string, string, string, string][] = [
        ["Employee", p.employee?.name ?? "", "Payslip No", slipNo],
        ["Employee ID", p.employee?.empId ?? "", "Status", p.status + (p.paidAt ? ` (${fmtDate(p.paidAt)})` : "")],
        ["Designation", p.employee?.role ?? "", "Pay period", monthLabel(p.month)],
      ];
      info.forEach((r, i) => {
        const row = ws.getRow(4 + i);
        row.values = [r[0], r[1], "", r[2], r[3]];
        row.getCell(1).font = row.getCell(4).font = { bold: true, color: { argb: "FF646A92" } };
      });

      const head = ws.getRow(8);
      head.values = ["Earnings", "Amount (BDT)", "", "Deductions", "Amount (BDT)"];
      head.eachCell(c => { c.font = { bold: true, color: { argb: "FFFFFFFF" } }; c.fill = brand; });
      for (let i = 0; i < rows; i++) {
        const [ek, ev] = earnings[i] ?? ["", null];
        const [dk, dv] = deductions[i] ?? ["", null];
        ws.getRow(9 + i).values = [ek ? label(ek) : "", ev, "", dk ? label(dk) : "", dv];
      }
      const t = ws.getRow(9 + rows);
      t.values = ["Gross earnings", gross, "", "Total deductions", totalDed];
      t.eachCell(c => { c.font = { bold: true }; c.fill = soft; });
      const n = ws.getRow(11 + rows);
      n.values = ["NET PAY (BDT)", p.net];
      n.getCell(1).font = n.getCell(2).font = { bold: true, size: 14, color: { argb: "FF4338CA" } };
      ws.mergeCells(`A${12 + rows}:E${12 + rows}`);
      ws.getCell(`A${12 + rows}`).value = `In words: ${inWords(p.net)} Taka Only`;
      ws.getCell(`A${12 + rows}`).font = { italic: true };
      for (let r = 9; r <= 11 + rows; r++) [2, 5].forEach(c => { ws.getRow(r).getCell(c).numFmt = "#,##0"; });

      const buf = await wb.xlsx.writeBuffer();
      save(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), fileName(p, "xlsx"));
    } catch (e) { setErr("Could not make the Excel file: " + (e as Error).message); }
    finally { setBusy(""); }
  };

  return (
    <div className="ps-overlay fixed inset-0 z-40 bg-black/60 backdrop-blur-sm overflow-y-auto p-4" onClick={onClose}>
      <style>{CSS}</style>
      <div className="max-w-3xl mx-auto my-6" onClick={e => e.stopPropagation()}>
        {/* toolbar */}
        <div className="ps-toolbar no-print flex flex-wrap items-center gap-2 mb-3">
          <button onClick={downloadPdf} disabled={!!busy} className="ps-act" style={{ ["--c" as string]: "#e11d48" }}>
            {busy === "pdf" ? <span className="ps-spin" /> : <Download size={16} />} PDF
          </button>
          <button onClick={downloadExcel} disabled={!!busy} className="ps-act" style={{ ["--c" as string]: "#059669" }}>
            {busy === "xlsx" ? <span className="ps-spin" /> : <FileSpreadsheet size={16} />} Excel
          </button>
          <button onClick={() => window.print()} disabled={!!busy} className="ps-act" style={{ ["--c" as string]: "#4338ca" }}>
            <Printer size={16} /> Print
          </button>
          <button onClick={onClose} className="ml-auto w-10 h-10 grid place-items-center rounded-full bg-white/15 text-white hover:bg-white/25" aria-label="Close"><X size={18} /></button>
        </div>
        {err && <p className="no-print mb-3 text-sm text-rose-100 bg-rose-600/40 rounded-lg px-3 py-2">{err}</p>}

        {/* the document */}
        <div ref={doc} className="ps-doc">
          <div className="ps-watermark">{p.status === "Paid" ? "PAID" : "PAYSLIP"}</div>

          <header className="ps-head ps-in" style={{ ["--d" as string]: "0s" }}>
            <div className="flex items-center gap-3">
              <span className="ps-logo">{company[0]}</span>
              <div><p className="text-xl font-extrabold tracking-tight">{company}</p><p className="text-xs opacity-80">Human Resource Management</p></div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-black tracking-widest">PAYSLIP</p>
              <p className="text-xs opacity-80">{monthLabel(p.month)}</p>
            </div>
          </header>

          <section className="ps-info ps-in" style={{ ["--d" as string]: ".1s" }}>
            {[
              ["Employee name", p.employee?.name ?? "—"], ["Employee ID", p.employee?.empId ?? "—"],
              ["Designation", p.employee?.role ?? "—"], ["Payslip no.", slipNo],
              ["Pay period", monthLabel(p.month)], ["Payment", p.status === "Paid" ? `Paid${p.paidAt ? " on " + fmtDate(p.paidAt) : ""}` : "Unpaid"],
            ].map(([k, v]) => <div key={k}><p className="ps-k">{k}</p><p className="ps-v">{v}</p></div>)}
          </section>

          <table className="ps-table ps-in" style={{ ["--d" as string]: ".2s" }}>
            <thead><tr><th>Earnings</th><th className="text-right">Amount (BDT)</th><th>Deductions</th><th className="text-right">Amount (BDT)</th></tr></thead>
            <tbody>
              {Array.from({ length: rows }, (_, i) => {
                const [ek, ev] = earnings[i] ?? [];
                const [dk, dv] = deductions[i] ?? [];
                return <tr key={i}><td>{ek ? label(ek) : ""}</td><td className="text-right">{ek ? amt(ev ?? 0) : ""}</td><td>{dk ? label(dk) : ""}</td><td className="text-right text-rose-600">{dk ? amt(dv ?? 0) : ""}</td></tr>;
              })}
              <tr className="ps-total"><td>Gross earnings</td><td className="text-right">{amt(gross)}</td><td>Total deductions</td><td className="text-right text-rose-600">{amt(totalDed)}</td></tr>
            </tbody>
          </table>

          <section className="ps-net ps-in" style={{ ["--d" as string]: ".3s" }}>
            <div><p className="ps-k !text-indigo-100">Net pay</p><p className="text-3xl font-black">BDT {amt(p.net)}</p></div>
            <p className="text-sm italic text-right max-w-xs opacity-90">{inWords(p.net)} Taka Only</p>
          </section>

          <section className="ps-sign ps-in" style={{ ["--d" as string]: ".4s" }}>
            <div className="ps-signbox">
              <div className="h-14" />
              <p className="ps-line">Employee signature</p>
            </div>
            <div className="relative grid place-items-center">
              <div className={`ps-stamp ${p.status === "Paid" ? "" : "unpaid"}`}><span>{p.status === "Paid" ? "PAID" : "UNPAID"}</span><small>{company}</small></div>
            </div>
            <div className="ps-signbox">
              <svg viewBox="0 0 200 60" className="h-14 w-full" aria-hidden>
                <path className="ps-sig" d="M10 42 C 22 10, 34 10, 30 38 S 44 50, 52 30 C 58 16, 64 20, 62 36 C 60 48, 74 44, 80 30 C 86 18, 92 28, 96 36 C 100 44, 110 40, 116 26 C 120 18, 124 24, 126 34 C 128 44, 140 42, 150 30 C 158 22, 168 26, 190 22" />
                <path className="ps-sig s2" d="M40 50 L 150 46" />
              </svg>
              <p className="ps-line">Authorised signature</p>
            </div>
          </section>

          <footer className="ps-foot ps-in" style={{ ["--d" as string]: ".5s" }}>
            This is a computer-generated payslip. Generated on {fmtDate(new Date().toISOString())}.
          </footer>
        </div>
      </div>
    </div>
  );
}

const CSS = `
.ps-act{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:12px;font-weight:600;font-size:14px;color:#fff;background:var(--c);box-shadow:0 10px 20px -8px var(--c),inset 0 1px 0 rgba(255,255,255,.3),inset 0 -2px 0 rgba(0,0,0,.2);transition:transform .15s,filter .15s}
.ps-act:hover:not(:disabled){transform:translateY(-2px);filter:brightness(1.08)}
.ps-act:disabled{opacity:.7}
.ps-spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;animation:psSpin .7s linear infinite}
@keyframes psSpin{to{transform:rotate(360deg)}}

.ps-doc{position:relative;overflow:hidden;background:#fff;color:#1e1b4b;border-radius:18px;box-shadow:0 40px 80px -30px rgba(0,0,0,.6);font-size:14px;animation:psPop .45s cubic-bezier(.2,.9,.3,1.2) both}
@keyframes psPop{from{opacity:0;transform:translateY(24px) scale(.97)}to{opacity:1;transform:none}}
.ps-in{animation:psRise .5s ease-out var(--d) both}
@keyframes psRise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.ps-watermark{position:absolute;inset:0;display:grid;place-items:center;font-size:120px;font-weight:900;letter-spacing:12px;color:#4338ca;opacity:.04;transform:rotate(-20deg);pointer-events:none}

.ps-head{display:flex;justify-content:space-between;align-items:center;padding:26px 32px;color:#fff;background:linear-gradient(120deg,#312e81,#4338ca 55%,#0f766e)}
.ps-logo{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;font-size:22px;font-weight:900;color:#4338ca;background:#fff;box-shadow:0 8px 18px -6px rgba(0,0,0,.4)}
.ps-info{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 24px;padding:22px 32px;background:#f5f6fd;border-bottom:1px solid #e3e6f5}
.ps-k{font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#7c82a8}
.ps-v{font-weight:600;margin-top:2px}

.ps-table{width:calc(100% - 64px);margin:22px 32px 0;border-collapse:collapse}
.ps-table th{font-size:11px;letter-spacing:.06em;text-transform:uppercase;text-align:left;color:#fff;background:#4338ca;padding:10px 12px}
.ps-table th:first-child{border-radius:10px 0 0 0}.ps-table th:last-child{border-radius:0 10px 0 0}
.ps-table td{padding:9px 12px;border-bottom:1px solid #eceef8}
.ps-table td:nth-child(2){border-right:1px solid #eceef8}
.ps-table tbody tr:nth-child(even):not(.ps-total) td{background:#fafbff}
.ps-total td{font-weight:700;background:#eef0fb;border-bottom:none}

.ps-net{display:flex;justify-content:space-between;align-items:center;gap:16px;margin:20px 32px 0;padding:18px 22px;border-radius:14px;color:#fff;background:linear-gradient(120deg,#4338ca,#6366f1);box-shadow:0 14px 28px -14px rgba(67,56,202,.8)}

.ps-sign{display:grid;grid-template-columns:1fr 140px 1fr;gap:20px;align-items:end;padding:28px 32px 8px}
.ps-line{border-top:1.5px solid #1e1b4b;padding-top:6px;font-size:12px;color:#646a92;text-align:center}
.ps-sig{fill:none;stroke:#1e3a8a;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:600;stroke-dashoffset:600;animation:psDraw 2.2s ease-in-out .8s forwards}
.ps-sig.s2{stroke-dasharray:120;stroke-dashoffset:120;animation:psDraw .5s ease-out 2.9s forwards}
@keyframes psDraw{to{stroke-dashoffset:0}}
.ps-stamp{width:110px;height:110px;border-radius:50%;border:4px double #059669;color:#059669;display:grid;place-content:center;text-align:center;transform:rotate(-14deg);animation:psStamp .5s cubic-bezier(.3,1.6,.5,1) 1.4s both}
.ps-stamp span{font-size:22px;font-weight:900;letter-spacing:3px}
.ps-stamp small{font-size:9px;font-weight:700;letter-spacing:1px;text-transform:uppercase;max-width:90px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.ps-stamp.unpaid{border-color:#e11d48;color:#e11d48}
@keyframes psStamp{from{opacity:0;transform:rotate(-14deg) scale(2.2)}to{opacity:.85;transform:rotate(-14deg) scale(1)}}
.ps-foot{margin-top:18px;padding:14px 32px;font-size:11px;color:#7c82a8;text-align:center;border-top:1px dashed #dfe2f2}

/* finished state, used for the PDF snapshot and printing */
.ps-static,.ps-static *{animation:none!important}
.ps-static .ps-sig{stroke-dashoffset:0}
.ps-static .ps-stamp{opacity:.85}

@media (max-width:640px){.ps-info{grid-template-columns:repeat(2,1fr)}.ps-sign{grid-template-columns:1fr 1fr}.ps-sign>div:nth-child(2){display:none}}
@media print{
  @page{size:A4;margin:10mm}
  body *{visibility:hidden!important}
  .ps-overlay{position:absolute!important;inset:0;background:none!important;backdrop-filter:none!important;padding:0!important;overflow:visible!important}
  .ps-doc,.ps-doc *{visibility:visible!important;animation:none!important}
  .ps-doc{position:absolute;left:0;top:0;width:100%;box-shadow:none;border-radius:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .ps-sig{stroke-dashoffset:0}.ps-stamp{opacity:.85}
}
@media (prefers-reduced-motion:reduce){.ps-doc,.ps-doc *{animation:none!important}.ps-sig{stroke-dashoffset:0}.ps-stamp{opacity:.85}}
`;
