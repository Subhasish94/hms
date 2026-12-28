import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import * as I from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { RESOURCES, SPECIAL, normRole } from "../config/resources";
export default function DashboardLayout() {
  const { user, signOut } = useAuth(), nav = useNavigate(), loc = useLocation(), role = normRole(user.role);
  const [open, setOpen] = useState(false), [mini, setMini] = useState(false), [dark, setDark] = useState(localStorage.getItem("hms_theme") === "dark");
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); localStorage.setItem("hms_theme", dark ? "dark" : "light"); }, [dark]);
  useEffect(() => setOpen(false), [loc.pathname]);
  const items = [
    ...SPECIAL.filter((s) => s.roles.includes(role) && ["", "qr", "icu"].includes(s.path)),
    ...Object.entries(RESOURCES).filter(([, r]) => r.roles[role] !== undefined).map(([k, r]) => ({ path: "r/" + k, label: r.title, icon: r.icon })),
    ...SPECIAL.filter((s) => s.roles.includes(role) && ["reports", "security", "profile"].includes(s.path)),
  ].map((i) => ({ ...i, Icon: I[i.icon] || I.Circle }));
  const Side = ({ compact }) => (<>
    <div className="flex h-16 items-center gap-2 px-4 font-bold text-white"><I.HeartPulse />{!compact && "City Care HMS"}</div>
    <nav className="flex-1 space-y-1 overflow-y-auto px-2">{items.map(({ path, label, Icon }) => (
      <NavLink key={path} to={"/app" + (path ? "/" + path : "")} end={path === ""} title={label} className={({ isActive }) => `flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm ${isActive ? "bg-white/20 font-semibold text-white" : "text-teal-50 hover:bg-white/10"}`}><Icon size={18} />{!compact && label}</NavLink>))}</nav>
    <button onClick={() => { signOut(); nav("/login"); }} className="m-2 flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm text-teal-50 hover:bg-white/10"><I.LogOut size={18} />{!compact && "Log out"}</button></>);
  const bottom = items.filter((i) => ["", "r/appointments", "r/prescriptions", "r/invoices", "profile"].includes(i.path));
  return (
    <div className="min-h-screen">
      <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col bg-brand-700 transition-all lg:flex ${mini ? "w-16" : "w-64"}`}><Side compact={mini} /></aside>
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)}><aside className="flex h-full w-64 flex-col bg-brand-700" onClick={(e) => e.stopPropagation()}><Side /></aside></div>}
      <div className={`transition-all ${mini ? "lg:pl-16" : "lg:pl-64"}`}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-white px-4 dark:border-slate-700 dark:bg-slate-800" style={{ paddingTop: "env(safe-area-inset-top)" }}>
          <button aria-label="Menu" className="lg:hidden" onClick={() => setOpen(true)}><I.Menu /></button>
          <button aria-label="Collapse sidebar" className="hidden lg:block" onClick={() => setMini(!mini)}><I.PanelLeft /></button>
          <span className="mr-auto font-semibold capitalize">{user.role === "superadmin" ? "Super Admin" : user.role} panel</span>
          <button aria-label="Toggle theme" onClick={() => setDark(!dark)}>{dark ? <I.Sun /> : <I.Moon />}</button>
          <span className="hidden text-sm sm:block">{user.name}</span>
        </header>
        <motion.main key={loc.pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-7xl p-4 pb-24 lg:pb-6"><Outlet /></motion.main>
      </div>
      {role === "patient" && <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-white pb-safe lg:hidden dark:bg-slate-800">{bottom.map(({ path, label, Icon }) => <NavLink key={path} end={path === ""} to={"/app" + (path ? "/" + path : "")} className={({ isActive }) => `flex min-h-[56px] flex-1 flex-col items-center justify-center text-xs ${isActive ? "font-semibold text-brand-600" : "text-slate-500"}`}><Icon size={20} />{label}</NavLink>)}</nav>}
    </div>
  );
}
