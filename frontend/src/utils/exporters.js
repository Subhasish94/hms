import Papa from "papaparse";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
const save = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href); };
export const exportCSV = (name, rows) => save(new Blob([Papa.unparse(rows)], { type: "text/csv" }), `${name}.csv`);
const head = (d, title, id) => { d.setFillColor(11, 95, 117); d.rect(0, 0, 210, 22, "F"); d.setTextColor(255); d.setFontSize(15); d.text("City Care Hospital", 14, 14); d.setTextColor(30); d.setFontSize(12); d.text(title, 14, 34); d.setFontSize(9); d.text(`Doc ID: ${id}   Date: ${new Date().toLocaleDateString()}`, 14, 40); };
export function exportPDF(title, cols, rows) { const d = new jsPDF(); head(d, `${title} Report`, "RPT-" + Date.now().toString(36).toUpperCase()); autoTable(d, { startY: 46, head: [cols.map((c) => c[1])], body: rows.map((r) => cols.map((c) => String(r[c[0]] ?? ""))) }); d.save(`${title}.pdf`); }
export function rowPDF(title, row, pairs) { const d = new jsPDF(); head(d, title, row.id); autoTable(d, { startY: 46, theme: "grid", body: pairs.map(([l, v]) => [l, String(v ?? "")]) }); d.save(`${title}-${row.id}.pdf`); }
