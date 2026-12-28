import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { securityAdmin, setDemoIp, getClientId } from "../../services/securityService";
import { useAuth } from "../../context/AuthContext";
export default function Security() {
  const [s, setS] = useState(securityAdmin.state()), [ip, setIp] = useState(""), [err, setErr] = useState("");
  const { signOut } = useAuth(), nav = useNavigate(); const refresh = () => setS(securityAdmin.state());
  const act = (fn) => { try { fn(); setErr(""); refresh(); } catch (e) { setErr(e.message); } };
  return (
    <main className="space-y-4">
      <div className="flex justify-between"><h1 className="text-2xl font-bold">Security</h1></div>
      <p className="text-sm">This device ID: <b>{getClientId()}</b>. Demo simulation only; real IP blocking needs the backend.</p>
      <div className="card space-y-2"><input className="input" placeholder="IP address (e.g. 203.0.113.5)" value={ip} onChange={(e) => setIp(e.target.value)} />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <div className="flex flex-wrap gap-2"><button className="btn" onClick={() => act(() => securityAdmin.block(ip, "Manual block"))}>Block</button>
          <button className="btn" onClick={() => act(() => securityAdmin.whitelist(ip))}>Whitelist</button>
          <button className="btn" onClick={() => { setDemoIp(ip); refresh(); }}>Use as my demo IP</button></div></div>
      <h2 className="font-semibold">Blocked</h2>
      {s.blocked.map((b) => <div key={b.id + b.at} className="card flex justify-between">{b.id} · {b.reason}<button className="underline" onClick={() => window.confirm("Unblock?") && act(() => securityAdmin.unblock(b.id))}>Unblock</button></div>)}
      {!s.blocked.length && <p>No blocked clients.</p>}
      <h2 className="font-semibold">Whitelist</h2>{s.whitelist.map((w) => <div key={w} className="card flex justify-between">{w}<button className="underline" onClick={() => act(() => securityAdmin.unwhitelist(w))}>Remove</button></div>)}
      <h2 className="font-semibold">Failed logins</h2>{s.log.slice(0, 30).map((l) => <div key={l.at} className="card text-sm">{new Date(l.at).toLocaleString()} · {l.email} · {l.clientId}</div>)}
    </main>
  );
}
