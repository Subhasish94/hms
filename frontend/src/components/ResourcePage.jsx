import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, Download, FileDown, Trash2, Pencil, X, FileText } from "lucide-react";
import { RESOURCES, normRole } from "../config/resources";
import { createRepository } from "../repositories/baseRepository";
import { useAuth } from "../context/AuthContext";
import { exportCSV, exportPDF, rowPDF } from "../utils/exporters";
const PER = 8;
const badge = (v) => { const s = String(v).toLowerCase(); const g = ["paid", "approved", "available", "present", "completed", "active"].includes(s), r = ["unpaid", "cancelled", "absent", "occupied", "inactive", "unavailable"].includes(s);
  return `rounded-full px-2 py-0.5 text-xs font-medium ${g ? "bg-emerald-100 text-emerald-700" : r ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`; };
export default function ResourcePage({ name: prop }) {
  const params = useParams(), name = prop || params.name, cfg = RESOURCES[name], { user } = useAuth(), role = normRole(user.role);
  const repo = useMemo(() => cfg && createRepository(name), [name]);
  const [rows, setRows] = useState([]), [refs, setRefs] = useState({}), [q, setQ] = useState(""), [page, setPage] = useState(1), [form, setForm] = useState(null), [toast, setToast] = useState("");
  const perm = cfg?.roles[role];
  async function load() {
    let r = await repo.getAll();
    if (user.patientId && cfg.owner) r = r.filter((x) => x[cfg.owner] === user.patientId);
    if (user.doctorId && cfg.doctorField) r = r.filter((x) => x[cfg.doctorField] === user.doctorId);
    setRows(r); const rf = {};
    for (const f of cfg.fields) if (f.ref && !rf[f.ref]) rf[f.ref] = await createRepository(f.ref).getAll();
    setRefs(rf);
  }
  useEffect(() => { if (cfg && perm !== undefined) { setPage(1); setQ(""); load(); } }, [name]);
  if (!cfg || perm === undefined) return <div className="card">You do not have access to this page.</div>;
  const list = cfg.fields.filter((f) => f.list);
  const show = (r, f) => (f.ref ? refs[f.ref]?.find((x) => x.id === r[f.k])?.name || r[f.k] || "-" : r[f.k] ?? "-");
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 2500); };
  const filtered = rows.filter((r) => JSON.stringify(Object.values(r)).toLowerCase().includes(q.toLowerCase()) || list.some((f) => String(show(r, f)).toLowerCase().includes(q.toLowerCase())));
  const pages = Math.max(1, Math.ceil(filtered.length / PER)), cur = filtered.slice((page - 1) * PER, page * PER);
  const cols = [["id", "ID"], ...list.map((f) => [f.k, f.l])];
  const flat = () => filtered.map((r) => ({ id: r.id, ...Object.fromEntries(list.map((f) => [f.k, show(r, f)])) }));
  const can = (c) => perm.includes(c);
  const openAdd = () => setForm({ ...Object.fromEntries(cfg.fields.filter((f) => f.d).map((f) => [f.k, f.d])), ...(user.patientId && cfg.fields.some((f) => f.k === "patientId") ? { patientId: user.patientId } : {}) });
  async function save(e) {
    e.preventDefault(); let v = { ...form };
    for (const f of cfg.fields) if (f.t === "number" && v[f.k] !== undefined && v[f.k] !== "") v[f.k] = Number(v[f.k]);
    if (cfg.compute) v = { ...v, ...cfg.compute(v) };
    if (v.id) { const { id, ...p } = v; await repo.update(id, p); } else await repo.create(v);
    setForm(null); flash("Saved"); load();
  }
  async function del(r) { if (window.confirm("Delete this record? This cannot be undone.")) { await repo.remove(r.id); flash("Deleted"); load(); } }
  const pdfRow = (r) => rowPDF(cfg.pdf, r, [["ID", r.id], ...cfg.fields.map((f) => [f.l, show(r, f)])]);
  const Actions = ({ r }) => (<div className="flex gap-2">
    <button title="Download PDF" aria-label="Download PDF" onClick={() => pdfRow(r)} className="p-2 text-brand-600"><FileText size={18} /></button>
    {can("u") && <button title="Edit" aria-label="Edit" onClick={() => setForm(r)} className="p-2 text-slate-600"><Pencil size={18} /></button>}
    {can("d") && <button title="Delete" aria-label="Delete" onClick={() => del(r)} className="p-2 text-red-600"><Trash2 size={18} /></button>}</div>);
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-bold">{cfg.title}</h1>
        <div className="relative w-full sm:w-64"><Search size={16} className="absolute left-3 top-4 text-slate-400" /><input className="input pl-9" placeholder="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
        <button className="btn !bg-slate-600" onClick={() => exportCSV(cfg.title, flat())}><Download size={16} className="mr-1" />CSV</button>
        <button className="btn !bg-slate-600" onClick={() => exportPDF(cfg.title, cols, flat())}><FileDown size={16} className="mr-1" />PDF</button>
        {can("c") && <button className="btn" onClick={openAdd}><Plus size={16} className="mr-1" />Add new</button>}
      </div>
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white md:block dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-left text-sm"><thead className="bg-slate-100 dark:bg-slate-700"><tr>{cols.map((c) => <th key={c[0]} className="p-3">{c[1]}</th>)}<th className="p-3">Actions</th></tr></thead>
          <tbody>{cur.map((r) => <tr key={r.id} className="border-t border-slate-100 dark:border-slate-700"><td className="p-3">{r.id}</td>{list.map((f) => <td key={f.k} className="p-3">{["status"].includes(f.k) ? <span className={badge(r[f.k])}>{r[f.k]}</span> : String(show(r, f))}</td>)}<td className="p-3"><Actions r={r} /></td></tr>)}</tbody></table>
      </div>
      <div className="space-y-2 md:hidden">{cur.map((r) => <div key={r.id} className="card space-y-1 text-sm"><div className="flex justify-between font-semibold"><span>{r.id}</span><Actions r={r} /></div>{list.map((f) => <div key={f.k} className="flex justify-between gap-2"><span className="text-slate-500">{f.l}</span><span className="text-right">{f.k === "status" ? <span className={badge(r[f.k])}>{r[f.k]}</span> : String(show(r, f))}</span></div>)}</div>)}</div>
      {!cur.length && <div className="card text-center">No records found. {can("c") && "Use Add new to create one."}</div>}
      <div className="flex items-center justify-between text-sm"><span>{filtered.length} records</span><div className="flex items-center gap-2"><button className="btn !min-h-0 !py-1" disabled={page < 2} onClick={() => setPage(page - 1)}>Prev</button>{page} / {pages}<button className="btn !min-h-0 !py-1" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></div></div>
      {toast && <div role="status" className="fixed bottom-20 right-4 z-50 rounded-lg bg-slate-900 px-4 py-2 text-white md:bottom-4">{toast}</div>}
      <AnimatePresence>{form && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 md:items-center">
          <motion.form initial={{ y: 40 }} animate={{ y: 0 }} onSubmit={save} className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-t-2xl bg-white p-5 md:rounded-2xl dark:bg-slate-800">
            <div className="flex justify-between"><h2 className="text-lg font-semibold">{form.id ? "Edit" : "Add"} {cfg.title}</h2><button type="button" aria-label="Close" onClick={() => setForm(null)}><X /></button></div>
            {cfg.fields.filter((f) => !(f.k === "patientId" && user.patientId)).map((f) => (<label key={f.k} className="block text-sm">{f.l}
              {f.t === "ref" ? <select className="input mt-1" required={!!f.req} value={form[f.k] || ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}><option value="">Select</option>{(refs[f.ref] || []).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
                : f.t === "select" ? <select className="input mt-1" value={form[f.k] || ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })}><option value="">Select</option>{f.ref ? (refs[f.ref] || []).map((o) => <option key={o.id} value={o.name}>{o.name}</option>) : f.opts.map((o) => <option key={o}>{o}</option>)}</select>
                : <input className="input mt-1" type={f.t} required={!!f.req} readOnly={!!f.ro} value={form[f.k] ?? ""} onChange={(e) => setForm({ ...form, [f.k]: e.target.value })} />}</label>))}
            <button className="btn w-full">Save changes</button>
          </motion.form></motion.div>)}</AnimatePresence>
    </section>
  );
}
