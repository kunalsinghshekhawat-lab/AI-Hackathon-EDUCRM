// This browser's device key. The private half is created as non-extractable, so page code,
// extensions reading storage, or a copied cookie cannot carry it to another computer.
import { api, IN_PAGE } from "./lib";
interface Device { id: string; key: CryptoKey | string }
// Only the single-file demo page sets this. The server edition always needs the browser's own key store.
interface Soft { softKey(): { key: string; jwk: JsonWebKey }; softSign(key: string, data: Uint8Array): Uint8Array }
let soft: Soft | null = null;
export const setSoft = (s: Soft) => { soft = s; };
const native = () => isSecureContext && !!crypto.subtle;
const open = () => new Promise<IDBDatabase>((ok, no) => { if (IN_PAGE) setTimeout(() => no(new Error("No storage")), 1500); const r = indexedDB.open("educrm-device", 1); r.onupgradeneeded = () => r.result.createObjectStore("d"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function store<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<T> { const db = await open(); return new Promise((ok, no) => { const r = f(db.transaction("d", mode).objectStore("d")); r.onsuccess = () => { ok(r.result as T); db.close(); }; r.onerror = () => no(r.error); }); }
export const supported = () => !!soft || (native() && !!window.indexedDB);
// The single-file page keeps the key in memory if the browser refuses storage to a local file.
let memory: Device | undefined;
export const getDevice = () => (memory ? Promise.resolve(memory) : fromStore());
const fromStore = () => store<Device | undefined>("readonly", (s) => s.get("me")).catch(() => undefined);
export const forgetDevice = () => { memory = undefined; return store("readwrite", (s) => s.delete("me")).catch((e) => { if (!IN_PAGE) throw e; }); };
export async function register(code: string, name: string) {
  const make = async () => { const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]) as CryptoKeyPair; return { key: k.privateKey as CryptoKey | string, jwk: await crypto.subtle.exportKey("jwk", k.publicKey) }; };
  const { key, jwk: j } = !soft ? await make() : native() ? await make().catch(() => soft!.softKey()) : soft.softKey();
  const r = await api("POST", "/api/devices/register", { code, name, publicKey: { kty: j.kty, crv: j.crv, x: j.x, y: j.y } });
  await store("readwrite", (s) => s.put({ id: r.deviceId, key }, "me")).catch((e) => { if (!IN_PAGE) throw e; memory = { id: r.deviceId, key }; });
}
export async function signIn(email: string, password: string, code?: string) {
  const d = await getDevice(); if (!d) throw new Error("This device is not registered.");
  const { nonce } = await api("POST", "/api/auth/challenge", { deviceId: d.id });
  const data = new TextEncoder().encode(nonce), sig = typeof d.key === "string" ? soft!.softSign(d.key, data) : new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, d.key, data));
  await api("POST", "/api/auth/login", { email, password, code, deviceId: d.id, nonce, signature: btoa(String.fromCharCode(...sig)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") });
}
