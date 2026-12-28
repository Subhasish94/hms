import { createRepository } from "../repositories/baseRepository";
import { checkAccess, recordFailure, recordSuccess } from "./securityService";
const users = createRepository("users");
export async function login(email, password) {
  const gate = checkAccess(email);
  if (!gate.ok) return { error: gate.reason === "blocked" ? "Access temporarily blocked." : "Too many failed attempts.", until: gate.until };
  const u = (await users.getAll()).find((x) => x.email === email && x.password === password);
  if (!u) return { error: "Invalid credentials", ...recordFailure(email) };
  recordSuccess(email);
  const { password: _p, ...safe } = u; return { user: safe };
}
export const homeFor = (role) => ({ patient: "/app", doctor: "/app", receptionist: "/app", manager: "/app", admin: "/app", superadmin: "/app" }[role] || "/");
