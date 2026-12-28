import { useEffect, useState } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { createRepository } from "../../repositories/baseRepository";
import { useAuth } from "../../context/AuthContext";
import { normRole } from "../../config/resources";
const COL = ["#0e7490", "#14b8a6", "#f59e0b", "#ef4444"];
const names = ["patients", "doctors", "staff", "appointments", "invoices", "beds", "medicines", "prescriptions", "notifications"];
const group = (rows, fn, val = () => 1) => { const m = {}; rows.forEach((r) => { const k = fn(r); m[k] = (m[k] || 0) + val(r); }); return Object.entries(m).sort().map(([name, value]) => ({ name, value })); };
export default function Dashboard() {
  const { user } = useAuth(), role = normRole(user.role), [d, setD] = useState(null);
  useEffect(() => { Promise.all(names.map((n) => createRepository(n).getAll())).then((r) => {
    const o = Object.fromEntries(names.map((n, i) => [n, r[i]]));
    if (user.patientId) for (const k of ["appointments", "prescriptions", "invoices"]) o[k] = o[k].filter((x) => x.patientId === user.patientId);
    if (user.doctorId) { o.appointments = o.appointments.filter((x) => x.doctorId === user.doctorId); o.prescriptions = o.prescriptions.filter((x) => x.doctorId === user.doctorId); }
    setD(o); }); }, []);
  if (!d) return <div className="animate-pulse space-y-3"><div className="h-24 rounded-xl bg-slate-200" /><div className="h-64 rounded-xl bg-slate-200" /></div>;
  const paid = d.invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amount - (i.discount || 0), 0);
  const due = d.invoices.filter((i) => i.status !== "Paid").reduce((s, i) => s + i.amount, 0);
  const icu = d.beds.filter((b) => b.type === "ICU"), today = new Date().toISOString().slice(0, 10);
  const stats = role === "patient" ? [["My appointments", d.appointments.length], ["Prescriptions", d.prescriptions.length], ["Invoices", d.invoices.length], ["Amount due", due]]
    : role === "doctor" ? [["My appointments", d.appointments.length], ["Pending", d.appointments.filter((a) => a.status === "Pending").length], ["Prescriptions written", d.prescriptions.length], ["Notifications", d.notifications.length]]
    : [["Patients", d.patients.length], ["Doctors", d.doctors.length], ["Staff", d.staff.length], ["Appointments", d.appointments.length], ["Today", d.appointments.filter((a) => a.date === today).length], ["Available doctors", d.doctors.filter((x) => x.status === "Available").length],
      ["Revenue", paid], ["Pending payments", due], ["Beds free", d.beds.filter((b) => b.status === "Available").length], ["Beds occupied", d.beds.filter((b) => b.status === "Occupied").length], ["ICU occupancy", Math.round((icu.filter((b) => b.status === "Occupied").length / (icu.length || 1)) * 100) + "%"], ["Low stock medicines", d.medicines.filter((m) => m.stock < 20).length]];
  const income = group(d.invoices.filter((i) => i.status === "Paid"), (i) => (i.date || "unknown").slice(0, 7), (i) => i.amount);
  const status = group(d.appointments, (a) => a.status);
  let c = 0; const growth = group(d.patients, (p) => (p.joined || "unknown").slice(0, 7)).map((x) => ({ name: x.name, value: (c += x.value) }));
  return (
    <div className="space-y-5"><h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map(([l, v]) => <div key={l} className="card"><div className="text-xs text-slate-500">{l}</div><div className="text-2xl font-bold">{typeof v === "number" && v > 999 ? v.toLocaleString() : v}</div></div>)}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        {role !== "patient" && <div className="card"><h2 className="mb-2 font-semibold">Monthly income</h2><div className="h-64"><ResponsiveContainer><BarChart data={income}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" fill="#0e7490" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div></div>}
        <div className="card"><h2 className="mb-2 font-semibold">Appointments by status</h2><div className="h-64"><ResponsiveContainer><PieChart><Pie data={status} dataKey="value" nameKey="name" outerRadius={90} label>{status.map((_, i) => <Cell key={i} fill={COL[i % 4]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div></div>
        {["admin", "manager"].includes(role) && <div className="card lg:col-span-2"><h2 className="mb-2 font-semibold">Patient growth</h2><div className="h-56"><ResponsiveContainer><AreaChart data={growth}><XAxis dataKey="name" /><YAxis /><Tooltip /><Area dataKey="value" stroke="#14b8a6" fill="#99f6e4" /></AreaChart></ResponsiveContainer></div></div>}
      </div>
      <div className="card"><h2 className="mb-2 font-semibold">Recent notifications</h2>{d.notifications.map((n) => <p key={n.id} className="border-t py-2 text-sm"><b>{n.title}</b>: {n.message}</p>)}</div>
    </div>);
}
