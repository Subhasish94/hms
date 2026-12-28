import seed from "../data/data.json";
// Reset old demo data saved by earlier versions (new seed data has different fields).
const VER = "2";
if (localStorage.getItem("hms_data_version") !== VER) {
  Object.keys(localStorage).filter((k) => k.startsWith("hms_") && !["hms_theme", "hms_device", "hms_security"].includes(k)).forEach((k) => localStorage.removeItem(k));
  localStorage.setItem("hms_data_version", VER);
}
// Mock repository (localStorage). Swap for an API repository later; same interface.
export function createRepository(name) {
  const key = `hms_${name}`;
  const read = () => {
    try { const v = JSON.parse(localStorage.getItem(key)); if (v) return v; } catch {}
    const d = seed[name] || []; localStorage.setItem(key, JSON.stringify(d)); return d;
  };
  const write = (d) => localStorage.setItem(key, JSON.stringify(d));
  return {
    getAll: async () => read(),
    getById: async (id) => read().find((r) => r.id === id) || null,
    create: async (item) => { const r = { id: `${name[0].toUpperCase()}${Date.now()}`, ...item }; write([...read(), r]); return r; },
    update: async (id, patch) => { const d = read().map((r) => (r.id === id ? { ...r, ...patch } : r)); write(d); return d.find((r) => r.id === id); },
    remove: async (id) => { write(read().filter((r) => r.id !== id)); return true; },
  };
}
