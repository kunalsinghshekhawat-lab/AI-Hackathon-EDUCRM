// The single-file web page: starts the in-page server, keeps its data in this browser, and shows the app.
import { useEffect } from "react"; import { createRoot } from "react-dom/client";
import { setTransport, useRoute } from "../web/src/lib"; import { Staff } from "../web/src/main"; import { Page } from "../web/src/enquire"; import { forgetDevice, setSoft } from "../web/src/device";
declare const startEngine: () => any;
const VERSION = 2; // Raise this when the sample data changes, so copies saved by an older page are replaced.
const MAX_AGE = 20 * 3600_000; // The sample data is dated around today, so an older copy is replaced.
// Some phone viewers have no storage, or never answer. The page then keeps everything in memory until it is closed.
const open = () => new Promise<IDBDatabase>((ok, no) => { setTimeout(() => no(new Error("No storage")), 1500); const r = indexedDB.open("educrm-page", 1); r.onupgradeneeded = () => r.result.createObjectStore("s"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function store(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<any> { const d = await open(); return new Promise((ok, no) => { const t = d.transaction("s", mode), r = f(t.objectStore("s")); t.oncomplete = () => { ok(r.result); d.close(); }; t.onerror = () => no(t.error); }); }
const read = () => store("readonly", (s) => s.get("copy")).catch(() => undefined);
let engine: any, stamp = "", born = Date.now(), seen = 0, timer: any, stopped = false;
// Several tabs can show this page at once. Each looks for newer data before it changes anything, and saves straight after.
const latest = () => store("readonly", (s) => s.get("stamp")).catch(() => undefined);
const save = async (sure = false) => { clearTimeout(timer); timer = 0; if (stopped || engine.writes() === seen) return; if (!sure && (await pull())) return; seen = engine.writes(); stamp = Date.now() + ":" + Math.random(); await store("readwrite", (s) => { s.put(stamp, "stamp"); return s.put({ ...engine.snapshot(), stamp, born, version: VERSION }, "copy"); }).catch(() => { /* works without storage until the page closes */ }); };
const soon = () => { if (!timer && engine.writes() !== seen) timer = setTimeout(save, 300); };
async function pull() { const l = await latest(); if (!l || l === stamp) return false; const s = await read(); if (!s) return false; if (s.born !== born) { location.reload(); return true; } engine.restore(s); stamp = s.stamp; seen = engine.writes(); window.dispatchEvent(new Event("badges")); return true; }
let turn: Promise<any> = Promise.resolve();
const change = (path: string, init: any) => (turn = turn.catch(() => {}).then(async () => { await pull(); const r = await engine.call(path, init); await save(true); return r; }));
const reset = async () => { stopped = true; await store("readwrite", (s) => { s.delete("stamp"); return s.delete("copy"); }).catch(() => {}); await forgetDevice(); location.hash = "/"; location.reload(); };
function Root() { const { path } = useRoute(), pub = path === "/enquire"; useEffect(() => { scrollTo(0, 0); }, [path]); return pub ? <Page /> : <Staff />; }
async function boot() {
  const s = await read(), good = s && s.version === VERSION && Date.now() - s.born < MAX_AGE; if (good) { (globalThis as any).__educrmSaved = s; stamp = s.stamp; born = s.born; } else await forgetDevice();
  try { engine = startEngine(); } catch (e) { if (!good) throw e; return reset(); }
  setSoft(engine);
  setTransport(async (path, init) => { if (init.method !== "GET") return change(path, init); const r = await engine.call(path, init); soon(); return r; });
  if (!good) { seen = -1; await save(true); }
  window.addEventListener("reset-demo", reset); window.addEventListener("hashchange", () => window.dispatchEvent(new Event("route"))); document.addEventListener("visibilitychange", () => void (document.hidden ? save() : pull())); setInterval(() => void pull(), 1500);
  createRoot(document.getElementById("root")!).render(<Root />);
}
setTimeout(() => boot().catch((e) => { console.error(e); createRoot(document.getElementById("root")!).render(<main><h1>EduCRM could not start</h1><p>Please open this page in an up-to-date Chrome or Edge browser.</p></main>); }), 30);
