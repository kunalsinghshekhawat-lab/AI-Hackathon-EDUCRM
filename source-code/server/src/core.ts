// Configuration, database, cryptography, audit and errors shared by every module.
import { DatabaseSync } from "node:sqlite";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import schema from "../db/001_init.sql";

const env = process.env;
export const demo = process.argv.includes("--demo") || env.DEMO_MODE === "true";
export const config = {
  demo,
  port: Number(env.PORT ?? 4100),
  host: env.HOST ?? "127.0.0.1",
  dataDir: path.resolve(env.DATA_DIR ?? "data"),
  trustProxy: env.TRUST_PROXY === "true",
  publicOrigin: env.PUBLIC_ORIGIN ?? "",
  secureCookies: env.SECURE_COOKIES === "true" || !!env.TLS_CERT || (env.PUBLIC_ORIGIN ?? "").startsWith("https://"),
  officeCidrs: (env.OFFICE_CIDRS ?? "127.0.0.0/8,::1/128").split(",").map((s) => s.trim()).filter(Boolean),
  tlsCert: env.TLS_CERT, tlsKey: env.TLS_KEY,
  idleMinutes: 30, sessionHours: 8, pageMax: 50, revealPerHour: 15, profilesPerHour: 120,
};

export type Role = "counsellor" | "team_lead" | "manager" | "it_admin" | "privacy_officer";
export interface User { id: string; name: string; email: string; role: Role; team_id: string | null; available: number; capacity: number; totp_enabled: number }
export interface Ctx { user: User; ip: string; deviceId: string | null; requestId: string }
export type Row = Record<string, any>;

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string, public fields?: Record<string, string>, public extra?: Row) { super(message); }
}
export const bad = (message: string, fields?: Record<string, string>) => new HttpError(422, "invalid", message, fields);
export const notFound = () => new HttpError(404, "not_found", "That record does not exist or is not in your scope.");
export const forbidden = (m = "Your role does not allow this action.") => new HttpError(403, "forbidden", m);
export const conflict = (m = "Someone else changed this record. Reload it and try again.") => new HttpError(409, "conflict", m);

// ---------- keys ----------
function masterKey(): Buffer {
  if (env.EDUCRM_DATA_KEY) {
    const k = Buffer.from(env.EDUCRM_DATA_KEY, "hex");
    if (k.length !== 32) throw new Error("EDUCRM_DATA_KEY must be 64 hexadecimal characters.");
    return k;
  }
  if (!demo) throw new Error("EDUCRM_DATA_KEY is required outside demo mode. See .env.example.");
  const f = path.join(config.dataDir, "demo-key");
  if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString("hex"), { mode: 0o600 });
  return Buffer.from(fs.readFileSync(f, "utf8").trim(), "hex");
}
fs.mkdirSync(config.dataDir, { recursive: true });
const master = masterKey();
export const derive = (label: string) => Buffer.from(crypto.hkdfSync("sha256", master, "educrm", label, 32));
const encKey = derive("identity-encryption"), idxKey = derive("identity-blind-index"), auditKey = derive("audit-chain");

export function encrypt(text: string): string {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", encKey, iv);
  const body = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64");
}
export function decrypt(value: string): string {
  const b = Buffer.from(value, "base64"), d = crypto.createDecipheriv("aes-256-gcm", encKey, b.subarray(0, 12));
  d.setAuthTag(b.subarray(12, 28));
  return d.update(b.subarray(28), undefined, "utf8") + d.final("utf8");
}
export const blindIndex = (kind: "phone" | "email", v: string) => crypto.createHmac("sha256", idxKey).update(kind + ":" + v).digest("hex");
export const sha256 = (v: string) => crypto.createHash("sha256").update(v).digest("hex");
export const token = (n = 32) => crypto.randomBytes(n).toString("base64url");
export const uuid = () => crypto.randomUUID();
export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16);
  return salt.toString("hex") + ":" + crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 5, maxmem: 64 * 1024 * 1024 }).toString("hex");
}
export function checkPassword(pw: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  return safeEqual(crypto.scryptSync(pw, Buffer.from(salt!, "hex"), 64, { N: 16384, r: 8, p: 5, maxmem: 64 * 1024 * 1024 }).toString("hex"), hash!);
}

// ---------- database ----------
const file = path.join(config.dataDir, "educrm.db");
export const freshDatabase = !fs.existsSync(file);
export const db = new DatabaseSync(file);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;");
if (freshDatabase) db.exec(schema);
const cache = new Map<string, ReturnType<DatabaseSync["prepare"]>>();
const stmt = (sql: string) => { let s = cache.get(sql); if (!s) cache.set(sql, (s = db.prepare(sql))); return s; };
export const all = (sql: string, ...p: any[]): Row[] => stmt(sql).all(...p) as Row[];
export const get = (sql: string, ...p: any[]): Row | undefined => stmt(sql).get(...p) as Row | undefined;
export const run = (sql: string, ...p: any[]) => stmt(sql).run(...p);
let depth = 0;
/** All-or-nothing unit of work. Nested calls join the outer transaction. */
export function tx<T>(fn: () => T): T {
  if (depth) return fn();
  db.exec("BEGIN IMMEDIATE"); depth++;
  try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; } finally { depth--; }
}
export const now = () => new Date().toISOString();
export function nextNumber(name: string): number {
  return get("INSERT INTO counters(name,n) VALUES(?,1) ON CONFLICT(name) DO UPDATE SET n=n+1 RETURNING n", name)!.n;
}

// ---------- settings ----------
export interface Hours { days: number[]; start: string; end: string; holidays: string[] }
export interface Settings { hours: Hours; firstResponseMinutes: number; stalledDays: number; privacyDays: number; officeCidrs: string[] }
export const defaults: Settings = { hours: { days: [1, 2, 3, 4, 5, 6], start: "09:30", end: "18:30", holidays: [] }, firstResponseMinutes: 60, stalledDays: 7, privacyDays: 30, officeCidrs: config.officeCidrs };
export function settings(): Settings {
  const r = get("SELECT value FROM settings WHERE key='app'");
  return r ? { ...defaults, ...JSON.parse(r.value) } : defaults;
}
export const saveSettings = (s: Settings) => run("INSERT INTO settings(key,value) VALUES('app',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", JSON.stringify(s));

// ---------- audit: hash-chained with a keyed HMAC, append-only by trigger ----------
export interface AuditInput { action: string; targetType: string; target: string; result?: "allowed" | "denied" | "alert"; reason?: string | null; at?: string }
export const SYSTEM: Ctx = { user: { id: "", name: "System", email: "", role: "system" as Role, team_id: null, available: 0, capacity: 1, totp_enabled: 0 }, ip: "", deviceId: null, requestId: "" };
const chain = (r: Row) => crypto.createHmac("sha256", auditKey).update(JSON.stringify([r.prev_hash, r.at, r.actor_id, r.actor, r.role, r.action, r.target_type, r.target, r.result, r.reason, r.ip, r.device_id])).digest("hex");
export function audit(ctx: Ctx, a: AuditInput) {
  tx(() => {
    const prev = get("SELECT hash FROM audit_events ORDER BY seq DESC LIMIT 1")?.hash ?? "genesis";
    const r: Row = { at: a.at ?? now(), actor_id: ctx.user.id || null, actor: ctx.user.name, role: ctx.user.role, action: a.action, target_type: a.targetType, target: a.target, result: a.result ?? "allowed", reason: a.reason ?? null, ip: ctx.ip || null, device_id: ctx.deviceId, prev_hash: prev };
    run("INSERT INTO audit_events(at,actor_id,actor,role,action,target_type,target,result,reason,ip,device_id,prev_hash,hash) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
      r.at, r.actor_id, r.actor, r.role, r.action, r.target_type, r.target, r.result, r.reason, r.ip, r.device_id, r.prev_hash, chain(r));
  });
}
export function verifyAudit(): { ok: boolean; checked: number; brokenAt: number | null; head: string } {
  let prev = "genesis", n = 0, last = 0;
  for (const r of all("SELECT * FROM audit_events ORDER BY seq")) {
    if (r.prev_hash !== prev || chain(r) !== r.hash || (last && r.seq !== last + 1)) return { ok: false, checked: n, brokenAt: r.seq, head: prev };
    prev = r.hash; last = r.seq; n++;
  }
  // sqlite_sequence remembers the highest number issued, so removing the newest rows is also detected.
  const issued = get("SELECT seq FROM sqlite_sequence WHERE name='audit_events'")?.seq ?? 0;
  return { ok: issued === last, checked: n, brokenAt: issued === last ? null : last + 1, head: prev };
}

// ---------- rate limits (per process) ----------
const buckets = new Map<string, number[]>();
export function limited(key: string, max: number, windowMs: number): boolean {
  const t = Date.now(), b = (buckets.get(key) ?? []).filter((x) => x > t - windowMs);
  if (b.length >= max) { buckets.set(key, b); return true; }
  b.push(t); buckets.set(key, b); return false;
}
setInterval(() => { const t = Date.now() - 3600_000; for (const [k, v] of buckets) if ((v.at(-1) ?? 0) < t) buckets.delete(k); }, 600_000).unref();
