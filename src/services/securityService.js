// DEMO ONLY: rate limiting / IP blocking simulated in localStorage.
// Real enforcement must be server-side (express-rate-limit, DB lockouts, real client IP).
const K = "hms_security";
const LOCKS = [60, 300, 900, 3600];
const MAX_ATTEMPTS = 5, WINDOW = 15 * 60 * 1000, LOCKOUTS_BEFORE_BLOCK = 3;
const get = () => { let s = {}; try { s = JSON.parse(localStorage.getItem(K)) || {}; } catch {} return { attempts: {}, blocked: [], whitelist: [], log: [], ...s }; };
const save = (s) => localStorage.setItem(K, JSON.stringify(s));
export const getClientId = () => {
  const ip = localStorage.getItem("hms_demo_ip"); if (ip) return ip;
  let d = localStorage.getItem("hms_device");
  if (!d) { d = "dev-" + Math.random().toString(36).slice(2, 8); localStorage.setItem("hms_device", d); }
  return d;
};
export const setDemoIp = (ip) => (ip ? localStorage.setItem("hms_demo_ip", ip) : localStorage.removeItem("hms_demo_ip"));
const validIp = (ip) => /^(\d{1,3}\.){3}\d{1,3}$/.test(ip) || /^[0-9a-f:]+:[0-9a-f:]*$/i.test(ip) || ip.startsWith("dev-");

export function checkAccess(email) {
  const s = get(), cid = getClientId(), now = Date.now();
  if (s.whitelist.includes(cid)) return { ok: true, attemptsLeft: MAX_ATTEMPTS };
  const b = s.blocked.find((x) => x.id === cid && (!x.until || x.until > now));
  if (b) return { ok: false, reason: "blocked", until: b.until };
  const a = s.attempts[`${cid}|${email}`];
  if (a?.lockUntil > now) return { ok: false, reason: "locked", until: a.lockUntil };
  return { ok: true, attemptsLeft: MAX_ATTEMPTS - (a && now - a.first < WINDOW ? a.count : 0) };
}
export function recordFailure(email) {
  const s = get(), cid = getClientId(), now = Date.now(), k = `${cid}|${email}`;
  let a = s.attempts[k] || { count: 0, first: now, lockouts: 0 };
  if (now - a.first > WINDOW) a = { ...a, count: 0, first: now };
  a.count++;
  s.log.unshift({ at: now, email, clientId: cid });
  if (a.count >= MAX_ATTEMPTS) {
    a.lockUntil = now + LOCKS[Math.min(a.lockouts, LOCKS.length - 1)] * 1000; a.lockouts++; a.count = 0;
    if (a.lockouts >= LOCKOUTS_BEFORE_BLOCK && !s.whitelist.includes(cid))
      s.blocked.push({ id: cid, reason: "Repeated lockouts", at: now, until: now + 3600e3 });
  }
  s.attempts[k] = a; s.log = s.log.slice(0, 200); save(s);
  return { attemptsLeft: Math.max(0, MAX_ATTEMPTS - a.count), until: a.lockUntil };
}
export const recordSuccess = (email) => { const s = get(); delete s.attempts[`${getClientId()}|${email}`]; save(s); };
export const securityAdmin = {
  state: get,
  block(id, reason = "Manual", hours = 0) {
    if (!validIp(id)) throw new Error("Invalid IP address");
    const s = get(); s.blocked.push({ id, reason, at: Date.now(), until: hours ? Date.now() + hours * 3600e3 : 0 }); save(s);
  },
  unblock(id) { const s = get(); s.blocked = s.blocked.filter((x) => x.id !== id); save(s); },
  whitelist(id) { const s = get(); if (!s.whitelist.includes(id)) s.whitelist.push(id); save(s); },
  unwhitelist(id) { const s = get(); s.whitelist = s.whitelist.filter((x) => x !== id); save(s); },
};
