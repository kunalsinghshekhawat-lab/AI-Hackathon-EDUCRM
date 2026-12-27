// Starts a private copy of the server and signs in the way a browser does, with a real device key.
import { spawn } from "node:child_process"; import * as fs from "node:fs"; import * as os from "node:os"; import * as path from "node:path"; import { webcrypto as wc } from "node:crypto";
export async function start(port, env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "educrm-it-"));
  const boot = async () => { const p = spawn(process.execPath, ["dist/server.mjs", "--demo"], { env: { ...process.env, DATA_DIR: dir, PORT: String(port), LOG: "off", ...env }, stdio: ["ignore", "ignore", "pipe"] }); let err = ""; p.stderr.on("data", (d) => (err += d)); for (let i = 0; i < 100; i++) { try { if ((await fetch(`http://127.0.0.1:${port}/api/health`)).ok) return p; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 150)); } throw new Error("Server did not start: " + err); };
  let proc = await boot(); const base = `http://127.0.0.1:${port}`;
  return { base, dir, restart: async () => { await stop(proc); proc = await boot(); }, stop: async () => { await stop(proc); fs.rmSync(dir, { recursive: true, force: true }); } };
}
const stop = (p) => new Promise((r) => { p.on("exit", r); p.kill(); });
export async function call(base, method, url, body, headers = {}) { const r = await fetch(base + url, { method, headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers }, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) }); const text = await r.text(); let data; try { data = JSON.parse(text); } catch { data = text; } return { status: r.status, data, headers: r.headers }; }
export async function device(base, name = "Test device") {
  const k = await wc.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, false, ["sign", "verify"]), j = await wc.subtle.exportKey("jwk", k.publicKey);
  const { data } = await call(base, "POST", "/api/demo/registration-code"), r = await call(base, "POST", "/api/devices/register", { code: data.code, name, publicKey: { kty: j.kty, crv: j.crv, x: j.x, y: j.y } });
  return { id: r.data.deviceId, code: data.code, sign: async (n) => Buffer.from(await wc.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k.privateKey, new TextEncoder().encode(n))).toString("base64url") };
}
export async function signIn(base, dev, first, password) {
  const pw = password ?? (await call(base, "GET", "/api/demo")).data.password, { data: c } = await call(base, "POST", "/api/auth/challenge", { deviceId: dev.id });
  const r = await call(base, "POST", "/api/auth/login", { email: first.includes("@") ? first : first + "@northfield.test", password: pw, deviceId: dev.id, nonce: c.nonce, signature: await dev.sign(c.nonce ?? "") });
  const cookie = r.headers.get("set-cookie")?.split(";")[0]; if (!cookie) return { login: r };
  const me = (await call(base, "GET", "/api/me", undefined, { cookie })).data;
  const go = (m, u, b, h = {}) => call(base, m, u, b, { cookie, "x-csrf-token": me.csrf, ...h });
  return { login: r, me, cookie, get: (u) => go("GET", u), post: (u, b = {}, h) => go("POST", u, b, h), patch: (u, b) => go("PATCH", u, b), put: (u, b) => go("PUT", u, b) };
}
