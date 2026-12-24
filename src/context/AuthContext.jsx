import { createContext, useContext, useState } from "react";
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(sessionStorage.getItem("hms_user")); } catch { return null; } });
  const signIn = (u) => { sessionStorage.setItem("hms_user", JSON.stringify(u)); setUser(u); };
  const signOut = () => { sessionStorage.removeItem("hms_user"); setUser(null); };
  return <Ctx.Provider value={{ user, signIn, signOut }}>{children}</Ctx.Provider>;
}
