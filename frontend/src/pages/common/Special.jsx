import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createRepository } from "../../repositories/baseRepository";
import ResourcePage from "../../components/ResourcePage";
import { RESOURCES } from "../../config/resources";
import { exportCSV, exportPDF } from "../../utils/exporters";
import { useAuth } from "../../context/AuthContext";
export function QrAttendance() {
  const [staff, setStaff] = useState([]), [sel, setSel] = useState(""), [code, setCode] = useState(""), [msg, setMsg] = useState(""), [tick, setTick] = useState(0);
  useEffect(() => { createRepository("staff").getAll().then((s) => { setStaff(s); setSel(s[0]?.id || ""); }); }, []);
  async function scan() {
    const id = code.replace("HMS-STAFF:", "").trim(), repo = createRepository("attendance"), s = staff.find((x) => x.id === id);
    if (!s) return setMsg("Unknown QR code. Scan a staff QR from this page.");
    const now = new Date(), t = now.toTimeString().slice(0, 5), date = now.toISOString().slice(0, 10);
    const open = (await repo.getAll()).find((a) => a.staffId === id && a.date === date && !a.checkOut);
    if (open) { await repo.update(open.id, { checkOut: t }); setMsg(`${s.name} checked out at ${t}`); }
    else { await repo.create({ staffId: id, date, checkIn: t, checkOut: "", status: t > "09:15" ? "Late" : "Present" }); setMsg(`${s.name} checked in at ${t}`); }
    setCode(""); setTick(tick + 1);
  }
  return (<div className="space-y-4"><h1 className="text-2xl font-bold">QR Attendance</h1>
    <div className="grid gap-4 md:grid-cols-2">
      <div className="card space-y-3 text-center"><select className="input" value={sel} onChange={(e) => setSel(e.target.value)}>{staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>{sel && <QRCodeSVG value={"HMS-STAFF:" + sel} size={160} className="mx-auto" />}<p className="text-xs">Staff QR code: HMS-STAFF:{sel}</p></div>
      <div className="card space-y-3"><h2 className="font-semibold">Scan check-in / check-out</h2><input className="input" placeholder="Scan or paste QR value" value={code} onChange={(e) => setCode(e.target.value)} /><button className="btn w-full" onClick={scan}>Record scan</button>{msg && <p role="status" className="text-sm text-emerald-700">{msg}</p>}<p className="text-xs text-slate-500">A hardware or phone QR reader that types the value works here. Camera scanning can be added later.</p></div></div>
    <ResourcePage key={tick} name="attendance" /></div>);
}
export function Icu() {
  const [pts, setPts] = useState([]);
  useEffect(() => { (async () => { const beds = (await createRepository("beds").getAll()).filter((b) => b.type === "ICU" && b.status === "Occupied"), p = await createRepository("patients").getAll();
    setPts(beds.map((b) => ({ id: b.id, name: p.find((x) => x.id === b.patientId)?.name || "Patient", hr: 80, sys: 120, dia: 80, t: 36.8, spo2: 97, rr: 16 }))); })(); }, []);
  useEffect(() => { const h = setInterval(() => setPts((a) => a.map((x) => ({ ...x, hr: Math.round(x.hr + (Math.random() - 0.5) * 12), spo2: Math.min(100, Math.round(x.spo2 + (Math.random() - 0.55) * 3)), sys: Math.round(x.sys + (Math.random() - 0.5) * 6), t: +(x.t + (Math.random() - 0.5) * 0.2).toFixed(1), rr: Math.round(x.rr + (Math.random() - 0.5) * 2) }))), 3000); return () => clearInterval(h); }, []);
  return (<div className="space-y-4"><h1 className="text-2xl font-bold">ICU Monitoring</h1><p className="rounded-lg bg-amber-100 p-3 text-sm text-amber-900">Simulated demo data. This is not connected to any medical equipment.</p>
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{pts.map((p) => { const crit = p.spo2 < 92 || p.hr > 120 || p.hr < 50; return (
      <div key={p.id} className={`card ${crit ? "!border-red-500" : ""}`}><div className="flex justify-between font-semibold"><span>{p.name} ({p.id})</span>{crit && <span className="text-red-600">Critical</span>}</div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-center text-sm">{[["Heart rate", p.hr + " bpm"], ["BP", p.sys + "/" + p.dia], ["Temp", p.t + " C"], ["SpO2", p.spo2 + "%"], ["Resp.", p.rr + "/min"]].map(([l, v]) => <div key={l} className="rounded-lg bg-slate-100 p-2 dark:bg-slate-700"><div className="text-xs text-slate-500">{l}</div><b>{v}</b></div>)}</div></div>); })}
      {!pts.length && <div className="card">No occupied ICU beds right now.</div>}</div></div>);
}
export function Reports() {
  const names = Object.keys(RESOURCES).filter((k) => !["notifications"].includes(k)); const [busy, setBusy] = useState("");
  async function run(n, type) { setBusy(n); const rows = await createRepository(n).getAll(), cfg = RESOURCES[n]; const cols = [["id", "ID"], ...cfg.fields.filter((f) => f.list).map((f) => [f.k, f.l])];
    type === "csv" ? exportCSV(cfg.title, rows) : exportPDF(cfg.title, cols, rows); setBusy(""); }
  return (<div className="space-y-4"><h1 className="text-2xl font-bold">Reports & exports</h1><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{names.map((n) => <div key={n} className="card flex items-center justify-between"><b>{RESOURCES[n].title}</b><div className="flex gap-2"><button className="btn !min-h-0 !py-1" disabled={busy === n} onClick={() => run(n, "csv")}>CSV</button><button className="btn !min-h-0 !py-1" disabled={busy === n} onClick={() => run(n, "pdf")}>PDF</button></div></div>)}</div></div>);
}
export function Profile() {
  const { user } = useAuth(), [f, setF] = useState({ cur: "", next: "" }), [m, setM] = useState("");
  async function change(e) { e.preventDefault(); const r = createRepository("users"), u = (await r.getAll()).find((x) => x.id === user.id);
    if (u.password !== f.cur) return setM("Current password is incorrect."); if (f.next.length < 8) return setM("New password must be at least 8 characters.");
    await r.update(u.id, { password: f.next }); setF({ cur: "", next: "" }); setM("Password changed."); }
  return (<div className="mx-auto max-w-md space-y-4"><h1 className="text-2xl font-bold">My profile</h1><div className="card"><b>{user.name}</b><br />{user.email}<br />Role: {user.role}</div>
    <form onSubmit={change} className="card space-y-2"><h2 className="font-semibold">Change password</h2><input required type="password" className="input" placeholder="Current password" value={f.cur} onChange={(e) => setF({ ...f, cur: e.target.value })} /><input required type="password" className="input" placeholder="New password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /><button className="btn w-full">Change password</button>{m && <p role="status" className="text-sm">{m}</p>}<p className="text-xs text-slate-500">Demo only: passwords are stored in this browser. A real backend must hash them.</p></form></div>);
}
