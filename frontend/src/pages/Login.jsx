import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { login, homeFor } from "../services/authService";
import { checkAccess } from "../services/securityService";
export default function Login() {
  const nav = useNavigate(), { signIn } = useAuth();
  const [f, setF] = useState({ email: "", password: "" }), [msg, setMsg] = useState(""), [until, setUntil] = useState(0), [left, setLeft] = useState(null), [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const secs = Math.max(0, Math.ceil((until - now) / 1000)), locked = secs > 0;
  async function submit(e) {
    e.preventDefault();
    const r = await login(f.email.trim(), f.password);
    if (r.user) { signIn(r.user); return nav(homeFor(r.user.role)); }
    setMsg(r.error); setUntil(r.until || 0); setLeft(r.attemptsLeft ?? null);
  }
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4">
      <form onSubmit={submit} className="card space-y-3">
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <input className="input" type="email" placeholder="Email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input className="input" type="password" placeholder="Password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {msg && <p role="alert" className="text-sm text-red-600">{msg}{left != null && !locked && ` ${left} attempts remaining.`}{locked && ` Try again in ${secs}s.`}</p>}
        <button className="btn w-full" disabled={locked}>Sign in</button>
        <p className="text-xs text-slate-500">Demo login (password Demo@123): patient@demo.com, doctor@demo.com, reception@demo.com, manager@demo.com, admin@demo.com, superadmin@demo.com. Rate limiting here is a demo simulation; enforce it on the server.</p>
      </form>
    </main>
  );
}
