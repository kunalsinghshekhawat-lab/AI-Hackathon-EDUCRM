// HTTP entry point: security headers, routing, validation and error handling.
import * as http from "node:http";
import * as https from "node:https";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { z, ZodError, type ZodTypeAny } from "zod";
import * as core from "./core";
import { all, audit, bad, config, db, freshDatabase, get, HttpError, limited, now, run, safeEqual, saveSettings, settings, sha256, SYSTEM, type Ctx, type Row } from "./core";
import * as auth from "./auth";
import * as policy from "./policy";
import type { Permission } from "./policy";
import * as st from "./students";
import * as pl from "./pipeline";
import * as al from "./allocation";
import * as gw from "./gateway";
import * as an from "./analytics";
import * as pr from "./privacy";
import { DEMO_USERS, demoPassword, seedAdmin, seedDemo } from "./seed";

// ---------- validation ----------
const str = (max: number, min = 1) => z.string().trim().min(min, min > 1 ? `Enter at least ${min} characters` : "Required").max(max, `Keep this under ${max} characters`);
const opt = <T extends ZodTypeAny>(t: T) => z.preprocess((v) => (v === "" || v === null ? undefined : v), t.optional());
const phone = z.string().transform(st.normalisePhone).refine((p) => /^\d{10}$/.test(p), "Enter a 10-digit phone number");
const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(200);
const when = z.string().datetime({ message: "Choose a date and time", offset: true }).transform((v) => new Date(v).toISOString());
const reason = str(300, 5), version = z.number().int();
const channel = z.enum(st.CHANNELS), language = z.enum(st.LANGUAGES);
const role = z.enum(["counsellor", "team_lead", "manager", "it_admin", "privacy_officer"]);
const reach = (v: { phone?: string; email?: string }) => !!(v.phone || v.email);
const lead = z.object({ name: str(80, 2), phone: opt(phone), email: opt(email), programmeId: opt(str(40)), campusId: opt(str(40)), source: z.enum(st.SOURCES), language: language.default("English"), message: opt(str(1000)), admissionOk: z.boolean().default(true), marketingOk: z.boolean().default(false), acknowledged: z.boolean().default(false) }).refine(reach, { message: "Enter a phone number or an email address", path: ["phone"] });
const enquiry = z.object({ name: str(80, 2), phone: opt(phone), email: opt(email), programmeId: opt(str(40)), campusId: opt(str(40)), language: language.default("English"), message: str(1000, 5), marketingOk: z.boolean().default(false), notice: z.literal(true, { errorMap: () => ({ message: "Please confirm that you have read the notice" }) }), website: z.string().max(200).optional() }).refine(reach, { message: "Enter a phone number or an email address", path: ["phone"] });
function known(i: { programmeId?: string; campusId?: string }) {
  if (i.programmeId && !get("SELECT 1 FROM programmes WHERE id=?", i.programmeId)) throw bad("Choose a programme from the list.", { programmeId: "Not a valid choice" });
  if (i.campusId && !get("SELECT 1 FROM campuses WHERE id=?", i.campusId)) throw bad("Choose a campus from the list.", { campusId: "Not a valid choice" });
}

// ---------- routes ----------
interface Req { ctx: Ctx; body: any; q: Record<string, string>; p: string[]; sid: string; ip: string; res: http.ServerResponse; headers: http.IncomingHttpHeaders }
interface Route { method: string; re: RegExp; perm: Permission | "signed-in" | "public"; schema?: ZodTypeAny; run(r: Req): unknown; path: string }
export const routes: Route[] = [];
const route = (spec: string, perm: Route["perm"], fn: Route["run"], schema?: ZodTypeAny) => { const [method, p] = spec.split(" "); routes.push({ method: method!, path: p!, re: new RegExp("^" + p!.replace(/:[a-z]+/g, "([\\w-]{1,64})") + "$"), perm, schema, run: fn }); };
const cookie = (v: string, age: number) => `educrm_session=${v}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${age}${config.secureCookies ? "; Secure" : ""}`;
const lookups = () => ({ programmes: all("SELECT id,code,name FROM programmes ORDER BY code"), campuses: all("SELECT id,name FROM campuses ORDER BY name"), languages: st.LANGUAGES, sources: st.SOURCES });

route("GET /api/health", "public", () => ({ ok: !!get("SELECT 1 AS x"), version: "1.0.0" }));
route("GET /api/public/options", "public", () => ({ ...lookups(), noticeVersion: st.NOTICE_VERSION, privacyDays: settings().privacyDays, demo: config.demo }));
// The hidden "website" field is a trap for automated form fillers: accept and discard.
route("POST /api/public/enquiry", "public", (r) => { if (r.body.website) return { received: true }; known(r.body); return gw.publicEnquiry(r.ip, r.body, false); }, enquiry);
route("POST /api/public/chat", "public", (r) => { if (r.body.website) return { received: true, token: core.token() }; known(r.body); return gw.publicEnquiry(r.ip, r.body, true); }, enquiry);
route("POST /api/public/chat/messages", "public", (r) => gw.chatSend(String(r.headers["x-chat-token"] ?? ""), r.body.body), z.object({ body: str(1000) }));
route("GET /api/public/chat/messages", "public", (r) => gw.chatRead(String(r.headers["x-chat-token"] ?? "")));
if (config.demo) route("GET /api/demo", "public", (r) => {
  auth.requireOffice(r.ip);
  if (limited("demo:" + r.ip, 60, 60_000)) throw new HttpError(429, "slow_down", "Too many requests.");
  return { password: demoPassword(), student: gw.demoStudentName(), accounts: DEMO_USERS.filter((u) => u[3]).map(([, name, role, blurb]) => ({ name, role, blurb, email: name.toLowerCase().replace(" ", ".") + "@northfield.test" })) };
});
if (config.demo) route("POST /api/demo/student", "public", (r) => gw.openStudentAccount(r.ip));
if (config.demo) route("GET /api/demo/student", "public", (r) => gw.studentView(String(r.headers["x-chat-token"] ?? "")));
if (config.demo) route("POST /api/demo/registration-code", "public", (r) => { auth.requireOffice(r.ip); if (limited("democode:" + r.ip, 20, 600_000)) throw new HttpError(429, "slow_down", "Too many requests."); return auth.createEnrolCode({ ...SYSTEM, ip: r.ip }, "Demo browser"); });
route("POST /api/devices/register", "public", (r) => { auth.requireOffice(r.ip); return auth.enrolDevice(r.ip, r.body.code, r.body.name, r.body.publicKey); }, z.object({ code: str(20), name: str(60, 2), publicKey: z.object({ kty: z.string(), crv: z.string(), x: z.string().max(60), y: z.string().max(60) }) }));
route("POST /api/auth/challenge", "public", (r) => { auth.requireOffice(r.ip); if (limited("chal:" + r.ip, 60, 60_000)) throw new HttpError(429, "slow_down", "Too many requests."); return auth.challenge(r.body.deviceId); }, z.object({ deviceId: str(64) }));
route("POST /api/auth/login", "public", (r) => {
  auth.requireOffice(r.ip);
  const s = auth.login(r.ip, r.body); r.res.setHeader("Set-Cookie", cookie(s.sid, config.sessionHours * 3600));
  return { ok: true };
}, z.object({ email: str(200), password: z.string().min(1).max(200), deviceId: str(64), nonce: str(100), signature: str(200), code: opt(z.string().regex(/^\d{6}$/, "Enter six digits")) }));
route("POST /api/auth/logout", "signed-in", (r) => { auth.logout(r.ctx, r.sid); r.res.setHeader("Set-Cookie", cookie("", 0)); return { ok: true }; });
route("GET /api/me", "signed-in", (r) => ({
  user: r.ctx.user, team: get("SELECT name FROM teams WHERE id=?", r.ctx.user.team_id)?.name ?? null, permissions: policy.permissionsFor(r.ctx.user), csrf: get("SELECT csrf FROM sessions WHERE id_hash=?", sha256(r.sid))!.csrf,
  demo: config.demo, idleMinutes: config.idleMinutes, lookups: { ...lookups(), stages: pl.STAGES, followupTypes: pl.FOLLOWUP_TYPES, outcomes: pl.OUTCOMES, counsellors: policy.can(r.ctx.user, "leads.assign") ? all("SELECT id,name FROM users WHERE role='counsellor' AND active=1 AND team_id=? ORDER BY name", r.ctx.user.team_id) : [] },
}));
route("GET /api/badges", "signed-in", (r) => {
  const s = policy.scope(r.ctx.user);
  if (s.sql === "0") return { privacy: policy.can(r.ctx.user, "privacy.manage") ? get("SELECT COUNT(*) n FROM privacy_requests WHERE status IN ('received','in_review')")!.n : 0 };
  const n = (sql: string, ...p: any[]) => get(sql, ...s.params, ...p)!.n;
  return { inbox: n(`SELECT COUNT(DISTINCT s.id) n FROM students s JOIN interactions i ON i.student_id=s.id WHERE ${s.sql} AND i.read_at IS NULL`), followups: n(`SELECT COUNT(*) n FROM followups f JOIN students s ON s.id=f.student_id WHERE ${s.sql} AND f.status='open' AND f.due_at < ?`, now()), leads: policy.can(r.ctx.user, "leads.assign") ? n(`SELECT COUNT(*) n FROM students s WHERE ${s.sql} AND s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed')`) : 0 };
});
route("POST /api/me/password", "signed-in", (r) => auth.changePassword(r.ctx, r.body.current, r.body.next, r.sid), z.object({ current: z.string().max(200), next: z.string().min(12, "Use at least 12 characters").max(200) }));
route("POST /api/me/totp", "signed-in", (r) => { if (config.demo) throw core.forbidden("Two-step sign-in is off for the shared demo accounts, so that nobody is locked out."); return auth.totpStart(r.ctx); });
route("POST /api/me/totp/confirm", "signed-in", (r) => auth.totpConfirm(r.ctx, r.body.code), z.object({ code: z.string().regex(/^\d{6}$/, "Enter six digits") }));
route("GET /api/dashboard", "signed-in", (r) => an.dashboard(r.ctx));

route("GET /api/students", "students.read", (r) => st.listStudents(r.ctx, r.q));
route("POST /api/students/check", "students.write", (r) => ({ matches: st.previewDuplicates(r.ctx, r.body) }), z.object({ name: str(80, 2), phone: opt(phone), email: opt(email), programmeId: opt(str(40)) }));
route("POST /api/students", "students.write", (r) => {
  known(r.body);
  const matches = st.previewDuplicates(r.ctx, r.body);
  if (matches.length && !r.body.acknowledged) throw new HttpError(409, "possible_duplicate", "This may already be on record.", undefined, { matches });
  const s = core.tx(() => {
    const x = st.createLead(r.ctx, r.body);
    // A counsellor keeps the lead they capture; a team lead's lead joins the allocation queue.
    if (r.ctx.user.role === "counsellor") { run("UPDATE students SET owner_id=? WHERE id=?", r.ctx.user.id, x.id); run("INSERT INTO assignments(id,student_id,to_user,mode,reason,by_user,at) VALUES(?,?,?,'self','Captured by this counsellor',?,?)", core.uuid(), x.id, r.ctx.user.id, r.ctx.user.id, now()); }
    return x;
  });
  return { ref: s.ref, flagged: matches.length };
}, lead);
route("GET /api/students/:ref", "students.read", (r) => st.student360(r.ctx, r.p[0]!));
route("PATCH /api/students/:ref", "students.write", (r) => { known(r.body); return st.updateStudent(r.ctx, r.p[0]!, r.body); }, z.object({ version, name: opt(str(80, 2)), programmeId: opt(str(40)), campusId: opt(str(40)), language: language.optional(), priority: z.enum(["high", "normal", "low"]).optional() }));
route("POST /api/students/:ref/reveal", "contact.reveal", (r) => st.revealContact(r.ctx, r.p[0]!, r.body.field, r.body.purpose), z.object({ field: z.enum(["phone", "email"]), purpose: reason }));
route("POST /api/students/:ref/stage", "students.write", (r) => pl.moveStage(r.ctx, r.p[0]!, r.body), z.object({ to: str(40), version, reason: opt(reason), scheduledAt: opt(when) }));
route("POST /api/students/:ref/notes", "students.write", (r) => st.addNote(r.ctx, r.p[0]!, r.body.body), z.object({ body: str(2000) }));
route("POST /api/students/:ref/application", "students.write", (r) => pl.setApplicationItem(r.ctx, r.p[0]!, r.body.item, r.body.done), z.object({ item: z.enum(pl.APPLICATION_ITEMS.map((a) => a.id) as [string, ...string[]]), done: z.boolean() }));
route("POST /api/students/:ref/preferences", "students.write", (r) => st.savePreference(r.ctx, r.p[0]!, r.body), z.object({ channel, purpose: z.enum(["admission", "marketing"]), status: z.enum(["allowed", "opted_out"]), source: str(200, 5) }));
route("POST /api/students/:ref/messages", "students.write", (r) => gw.sendMessage(r.ctx, r.p[0]!, r.body), z.object({ channel: z.enum(["whatsapp", "sms", "email", "chat"]), purpose: z.enum(["admission", "marketing"]), body: str(1000) }));
route("POST /api/students/:ref/interactions", "students.write", (r) => gw.logInteraction(r.ctx, r.p[0]!, r.body), z.object({ channel: z.enum(["phone", "walk_in", "video"]), direction: z.enum(["inbound", "outbound"]), body: str(1000, 5), minutes: opt(z.number().int().min(1).max(600)) }));
route("POST /api/students/:ref/reassign-request", "students.write", (r) => al.requestReassign(r.ctx, r.p[0]!, r.body.reason), z.object({ reason }));
route("POST /api/students/:ref/read", "students.write", (r) => gw.readThread(r.ctx, r.p[0]!));
route("GET /api/inbox", "students.read", (r) => gw.inbox(r.ctx, r.q));
route("GET /api/pipeline", "students.read", (r) => ({ stages: pl.board(r.ctx, r.q), stalledDays: settings().stalledDays }));
route("GET /api/followups", "students.read", (r) => pl.listFollowups(r.ctx, r.q));
route("POST /api/followups", "students.write", (r) => pl.createFollowup(r.ctx, r.body), z.object({ ref: str(20), type: z.enum(pl.FOLLOWUP_TYPES), priority: z.enum(["high", "normal", "low"]), dueAt: when, note: opt(str(500)) }));
route("POST /api/followups/:id", "students.write", (r) => pl.changeFollowup(r.ctx, r.p[0]!, r.body), z.object({ action: z.enum(["complete", "reschedule"]), outcome: opt(z.enum(pl.OUTCOMES)), dueAt: opt(when), note: opt(str(500)) }));

route("GET /api/allocation", "leads.assign", (r) => ({ ...al.overview(r.ctx), duplicates: st.listDuplicates(r.ctx), unmatched: gw.unmatched(r.ctx) }));
route("GET /api/allocation/:ref", "leads.assign", (r) => al.explain(r.ctx, r.p[0]!));
route("POST /api/allocation/assign-all", "leads.assign", (r) => al.assignAll(r.ctx));
route("POST /api/allocation/:ref", "leads.assign", (r) => al.assign(r.ctx, r.p[0]!, r.body), z.object({ toUserId: str(64), version, reason: opt(reason) }));
route("POST /api/reassign-requests/:id/decline", "leads.assign", (r) => al.declineReassign(r.ctx, r.p[0]!, r.body.reason), z.object({ reason }));
route("POST /api/team/:id/availability", "leads.assign", (r) => al.setAvailability(r.ctx, r.p[0]!, r.body.available), z.object({ available: z.boolean() }));
route("POST /api/duplicates/:id", "duplicates.review", (r) => st.resolveDuplicate(r.ctx, r.p[0]!, r.body.decision, r.body.reason), z.object({ decision: z.enum(["merge", "distinct"]), reason }));
route("POST /api/unmatched/:id", "duplicates.review", (r) => gw.linkEvent(r.ctx, r.p[0]!, r.body.ref), z.object({ ref: str(20) }));

route("GET /api/analytics", "analytics.read", (r) => an.analytics(r.ctx, [30, 60, 90].includes(Number(r.q.days)) ? Number(r.q.days) : 90));
route("GET /api/settings", "analytics.read", () => { const { officeCidrs, ...s } = settings(); return s; });
route("PUT /api/settings", "settings.write", (r) => {
  if (r.body.hours.start >= r.body.hours.end) throw bad("Closing time must be after opening time.", { end: "Must be after opening time" });
  saveSettings({ ...settings(), ...r.body }); audit(r.ctx, { action: "Service targets changed", targetType: "settings", target: "Operating hours and targets", reason: r.body.firstResponseMinutes + " min first response" }); return { ok: true };
}, z.object({ hours: z.object({ days: z.array(z.number().int().min(0).max(6)).min(1, "Choose at least one day"), start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), holidays: z.array(z.string().date("Use valid dates")).max(60) }), firstResponseMinutes: z.number().int().min(5).max(2880), stalledDays: z.number().int().min(1).max(90), privacyDays: z.number().int().min(1).max(90, "Rule 14(3) sets a limit of 90 days") }));

route("GET /api/privacy", "privacy.manage", (r) => pr.listRequests(r.q));
route("GET /api/privacy/:ref", "privacy.manage", (r) => pr.readRequest(r.ctx, r.p[0]!));
const newRequest = z.object({ studentRef: str(20), type: z.enum(["access", "correction", "erasure", "opt_out"]), detail: str(1000, 5) });
route("POST /api/privacy", "privacy.manage", (r) => pr.createRequest(r.ctx, r.body), newRequest);
route("POST /api/students/:ref/privacy-request", "students.write", (r) => pr.createRequest(r.ctx, { ...r.body, studentRef: r.p[0]! }), newRequest.omit({ studentRef: true }));
route("POST /api/privacy/:ref", "privacy.manage", (r) => pr.advanceRequest(r.ctx, r.p[0]!, r.body), z.object({ action: z.enum(["take", "verify", "complete", "decline"]), version, resolution: opt(str(500, 5)), correction: z.object({ field: z.enum(["name", "phone", "email"]), value: str(200) }).optional() }));

const auditPage = (q: Record<string, string>) => {
  const w = ["1"], p: any[] = [];
  if (q.q) { const v = `%${q.q.replace(/[\\%_]/g, "\\$&")}%`; w.push("(actor LIKE ? ESCAPE '\\' OR action LIKE ? ESCAPE '\\' OR target LIKE ? ESCAPE '\\' OR reason LIKE ? ESCAPE '\\')"); p.push(v, v, v, v); }
  if (q.result) { w.push("result=?"); p.push(q.result); }
  if (q.action) { w.push("action=?"); p.push(q.action); }
  const size = 25, total = get(`SELECT COUNT(*) n FROM audit_events WHERE ${w.join(" AND ")}`, ...p)!.n, pages = Math.max(1, Math.ceil(total / size)), page = Math.min(pages, Math.max(1, Number(q.page) || 1));
  return { items: all(`SELECT e.seq,e.at,e.actor,e.role,e.action,e.target,e.result,e.reason,e.ip,d.name AS device FROM audit_events e LEFT JOIN devices d ON d.id=e.device_id WHERE ${w.join(" AND ")} ORDER BY e.seq DESC LIMIT ? OFFSET ?`, ...p, size, (page - 1) * size), total, page, pages, actions: all("SELECT DISTINCT action FROM audit_events ORDER BY action").map((a) => a.action) };
};
route("GET /api/audit", "audit.read", (r) => auditPage(r.q));
route("POST /api/audit/verify", "audit.read", (r) => { const v = core.verifyAudit(); audit(r.ctx, { action: "Audit trail verified", targetType: "system", target: "Audit trail", result: v.ok ? "allowed" : "alert", reason: v.ok ? `${v.checked} events intact` : `Broken at event ${v.brokenAt}` }); return v; });
route("GET /api/security", "security.read", (r) => ({
  ...auth.listAccess(), gateway: gw.health(), ip: r.ctx.ip, deviceId: r.ctx.deviceId, officeCidrs: settings().officeCidrs, networkOpen: policy.networkIsOpen(), demo: config.demo, https: config.secureCookies, limits: { reveal: config.revealPerHour, profiles: config.profilesPerHour, page: config.pageMax, idle: config.idleMinutes, session: config.sessionHours },
  events: all("SELECT at,actor,action,target,result,reason,ip FROM audit_events WHERE result<>'allowed' ORDER BY seq DESC LIMIT 12"), permissions: policy.permissions,
}));
route("POST /api/security/check", "security.read", (r) => {
  const ip = policy.normaliseIp(r.body.ip); let ok = false; try { ok = policy.onOfficeNetwork(ip); } catch { /* invalid address is simply not allowed */ }
  const device = r.body.deviceId ? get("SELECT status FROM devices WHERE id=?", r.body.deviceId)?.status === "active" : false;
  return { network: ok, device, allowed: ok && device };
}, z.object({ ip: z.string().trim().max(60), deviceId: opt(str(64)) }));
route("PUT /api/security/network", "security.manage", (r) => {
  const list = r.body.cidrs as string[];
  try { policy.parseCidrs(list); } catch (e) { throw bad((e as Error).message, { cidrs: (e as Error).message }); }
  if (!policy.onOfficeNetwork(r.ctx.ip, list)) throw bad(`This change would lock you out: your address ${r.ctx.ip} is not in the new list.`, { cidrs: "Must include your own address" });
  const before = settings(); saveSettings({ ...before, officeCidrs: list });
  audit(r.ctx, { action: "Office network rule changed", targetType: "settings", target: "Office network", reason: `${before.officeCidrs.join(", ")} to ${list.join(", ")}. ${r.body.reason}` }); return { ok: true };
}, z.object({ cidrs: z.array(z.string().trim().max(60)).min(1).max(50), reason }));
route("POST /api/security/registration-code", "security.manage", (r) => auth.createEnrolCode(r.ctx, r.body.label), z.object({ label: str(60, 2) }));
route("POST /api/security/devices/:id/revoke", "security.manage", (r) => auth.revokeDevice(r.ctx, r.p[0]!, r.body.reason), z.object({ reason }));
route("POST /api/security/users", "security.manage", (r) => auth.createUser(r.ctx, r.body), z.object({ name: str(80, 2), email, role, teamId: opt(str(40)).transform((v) => v ?? null) }));
route("PATCH /api/security/users/:id", "security.manage", (r) => auth.updateUser(r.ctx, r.p[0]!, r.body), z.object({ role: role.optional(), active: z.boolean().optional(), unlock: z.boolean().optional(), signOut: z.boolean().optional(), reason }));
if (config.demo) route("POST /api/simulate", "gateway.simulate", (r) => { if (!policy.can(r.ctx.user, "students.read") && r.body.ref) throw core.forbidden(); return gw.simulate(r.ctx, r.body); }, z.object({ channel: z.enum(["whatsapp", "phone", "sms", "email", "video"]), ref: opt(str(20)), body: str(500, 3), test: opt(z.enum(["replay", "forged"])) }));

// ---------- server ----------
const here = path.dirname(fileURLToPath(import.meta.url)), webRoot = path.join(here, "web");
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".woff": "font/woff", ".txt": "text/plain; charset=utf-8" };
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";
function clientIp(req: http.IncomingMessage) {
  const direct = policy.normaliseIp(req.socket.remoteAddress ?? "");
  // Only the last hop, added by our own proxy, can be trusted. Earlier entries are client-supplied.
  const fwd = config.trustProxy ? String(req.headers["x-forwarded-for"] ?? "").split(",").at(-1)!.trim() : "";
  return fwd ? policy.normaliseIp(fwd) : direct;
}
async function readBody(req: http.IncomingMessage): Promise<string> {
  const chunks: Buffer[] = []; let n = 0;
  for await (const c of req) { n += (c as Buffer).length; if (n > 256 * 1024) throw new HttpError(413, "too_large", "The request is too large."); chunks.push(c as Buffer); }
  return Buffer.concat(chunks).toString("utf8");
}
function sameOrigin(req: http.IncomingMessage) {
  const o = req.headers.origin; if (!o) return true;
  if (config.publicOrigin) return o === config.publicOrigin;
  try { return new URL(o).host === req.headers.host; } catch { return false; }
}
const send = (res: http.ServerResponse, status: number, body: unknown) => { if (res.headersSent) return; res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(body)); };
const log = (o: Row) => { if (process.env.LOG !== "off") process.stdout.write(JSON.stringify({ at: now(), ...o }) + "\n"); };

async function handle(req: http.IncomingMessage, res: http.ServerResponse) {
  const requestId = core.uuid(), started = Date.now(), url = new URL(req.url ?? "/", "http://x"), ip = clientIp(req);
  for (const [k, v] of Object.entries({ "Content-Security-Policy": CSP, "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Permissions-Policy": "camera=(), microphone=(), geolocation=(), display-capture=()", "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Resource-Policy": "same-origin", "X-Request-Id": requestId, ...(config.secureCookies ? { "Strict-Transport-Security": "max-age=31536000" } : {}) })) res.setHeader(k, v);
  let routeName = "static", who = "";
  try {
    if (!url.pathname.startsWith("/api/")) return serveStatic(req, res, url.pathname);
    // Provider webhooks: authenticated by signature, not by session or office network.
    const hook = /^\/api\/gateway\/([a-z_]+)$/.exec(url.pathname);
    if (hook) {
      routeName = "/api/gateway/:channel";
      if (limited("hook:" + ip, 600, 60_000)) throw new HttpError(429, "slow_down", "Too many requests.");
      if (req.method === "GET" && hook[1] === "whatsapp" && process.env.WHATSAPP_VERIFY_TOKEN && url.searchParams.get("hub.mode") === "subscribe" && safeEqual(url.searchParams.get("hub.verify_token") ?? "", process.env.WHATSAPP_VERIFY_TOKEN)) { res.writeHead(200, { "Content-Type": "text/plain" }); return void res.end((url.searchParams.get("hub.challenge") ?? "").replace(/\W/g, "")); }
      if (req.method !== "POST") throw new HttpError(405, "method", "Use POST.");
      return send(res, 200, gw.receive(hook[1]!, req.headers, await readBody(req), ip));
    }
    const here_ = routes.filter((r) => r.re.test(url.pathname)), r = here_.find((x) => x.method === req.method);
    if (!r) throw here_.length ? new HttpError(405, "method", "That method is not supported here.") : new HttpError(404, "not_found", "There is nothing at this address.");
    routeName = r.path;
    if (req.method !== "GET" && !sameOrigin(req)) throw new HttpError(403, "cross_site", "This request came from another site.");
    let ctx: Ctx = { ...SYSTEM, ip, requestId }, sid = "";
    if (r.perm !== "public") {
      sid = /(?:^|;\s*)educrm_session=([\w-]+)/.exec(req.headers.cookie ?? "")?.[1] ?? "";
      const a = auth.authenticate(sid, ip, requestId); ctx = a.ctx; who = ctx.user.id;
      if (req.method !== "GET" && !safeEqual(String(req.headers["x-csrf-token"] ?? ""), a.csrf)) throw new HttpError(403, "csrf", "Your session could not be confirmed. Reload the page.");
      if (limited("api:" + who, 600, 60_000)) throw new HttpError(429, "slow_down", "Too many requests. Wait a moment.");
      if (r.perm !== "signed-in") policy.require_(ctx, r.perm);
    }
    let body: any;
    if (req.method !== "GET") {
      const raw = await readBody(req);
      if (raw && !String(req.headers["content-type"]).startsWith("application/json")) throw new HttpError(415, "media_type", "Send JSON.");
      try { body = raw ? JSON.parse(raw) : {}; } catch { throw bad("The request is not valid JSON."); }
      if (r.schema) body = r.schema.parse(body);
    }
    // A repeated submission with the same key returns the first answer instead of running twice.
    const key = req.method === "POST" && who && req.headers["idempotency-key"] ? sha256(who + "|" + url.pathname + "|" + String(req.headers["idempotency-key"]).slice(0, 100)) : "";
    const q = Object.fromEntries([...url.searchParams].map(([k, v]) => [k, v.slice(0, 100)]));
    const go = () => r.run({ ctx, body, q, p: r.re.exec(url.pathname)!.slice(1), sid, ip, res, headers: req.headers });
    if (!key) return send(res, 200, go());
    const prior = get("SELECT response FROM idempotency WHERE key=?", key);
    if (prior) return send(res, 200, JSON.parse(prior.response));
    const out = go(); run("INSERT OR IGNORE INTO idempotency(key,response,at) VALUES(?,?,?)", key, JSON.stringify(out), now());
    send(res, 200, out);
  } catch (e) {
    if (e instanceof ZodError) return send(res, 422, { code: "invalid", message: "Check the highlighted fields.", fields: Object.fromEntries(e.issues.map((i) => [i.path.join(".") || "form", i.message === "Required" ? "This field is required" : i.message])), requestId });
    if (e instanceof HttpError) return send(res, e.status, { code: e.code, message: e.message, fields: e.fields, ...e.extra, requestId });
    log({ level: "error", requestId, route: routeName, error: (e as Error).stack });
    send(res, 500, { code: "server_error", message: "Something went wrong on the server. Nothing was saved. Quote this code if you report it: " + requestId.slice(0, 8), requestId });
  } finally { if (routeName !== "static") log({ level: "info", requestId, method: req.method, route: routeName, status: res.statusCode, ms: Date.now() - started, user: who || undefined }); }
}
function serveStatic(req: http.IncomingMessage, res: http.ServerResponse, p: string) {
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return void res.end(); }
  let f = path.normalize(path.join(webRoot, p));
  const isFile = f.startsWith(webRoot + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile();
  if (!isFile) { if (path.extname(p)) { res.writeHead(404, { "Content-Type": "text/plain" }); return void res.end("Not found"); } f = path.join(webRoot, /^\/enquire\/?$/.test(p) ? "enquire.html" : "index.html"); }
  const ext = path.extname(f);
  res.writeHead(200, { "Content-Type": TYPES[ext] ?? "application/octet-stream", "Cache-Control": ext === ".woff" ? "public, max-age=604800" : "no-cache" });
  if (req.method === "HEAD") return void res.end();
  fs.createReadStream(f).pipe(res);
}

if (freshDatabase) { try { config.demo ? seedDemo() : seedAdmin(); } catch (e) { db.close(); fs.rmSync(path.join(config.dataDir, "educrm.db"), { force: true }); console.error((e as Error).message); process.exit(1); } }
else if (!get("SELECT 1 FROM users LIMIT 1")) { console.error("The database is empty. Delete the data folder and start again."); process.exit(1); }
setInterval(() => { try { gw.retryDue(); gw.flushOutbox(); run("DELETE FROM idempotency WHERE at < ?", new Date(Date.now() - 86_400_000).toISOString()); } catch (e) { log({ level: "error", route: "worker", error: String(e) }); } }, 1500).unref();
const server = config.tlsCert && config.tlsKey ? https.createServer({ cert: fs.readFileSync(config.tlsCert), key: fs.readFileSync(config.tlsKey) }, handle) : http.createServer(handle);
server.requestTimeout = 20_000;
server.on("error", (e: NodeJS.ErrnoException) => { console.error(e.code === "EADDRINUSE" ? `Port ${config.port} is already in use. Set PORT to another number and try again.` : e.message); process.exit(1); });
server.listen(config.port, config.host, () => {
  console.log(`\nEduCRM is running at ${config.tlsCert ? "https" : "http"}://localhost:${config.port}`);
  console.log(`Public enquiry page: /enquire`);
  if (config.demo) console.log("Demo mode: synthetic data, simulated providers. Demo accounts are listed on the sign-in page.\n");
});
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => { server.close(() => { db.close(); process.exit(0); }); setTimeout(() => process.exit(0), 1500).unref(); });
