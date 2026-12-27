// One gateway for every channel. Provider payloads are verified, normalised to ChannelEvent,
// stored once, then processed onto a single student timeline.
import * as crypto from "node:crypto";
import { all, audit, bad, blindIndex, conflict, decrypt, demo, derive, encrypt, get, HttpError, limited, now, run, safeEqual, sha256, SYSTEM, token, tx, uuid, type Ctx, type Row } from "./core";
import { scope, studentInScope } from "./policy";
import { addInteraction, createLead, currentPreferences, maskPhone, maskEmail, normalisePhone, type Channel } from "./students";
import { APPLICATION_ITEMS } from "./pipeline";

export interface ChannelEvent { provider: string; channel: Channel; eventId: string; occurredAt: string; kind: string; body: string; contact: { name?: string; phone?: string; email?: string } }
interface Adapter { provider: string; scheme: "meta" | "educrm"; parse(p: any): ChannelEvent; sample(c: Row, body: string, id: string): unknown }
const iso = (v: unknown) => { const d = new Date(typeof v === "number" || /^\d{9,11}$/.test(String(v)) ? Number(v) * 1000 : String(v)); if (isNaN(+d)) throw bad("The event has no valid time."); return d.toISOString(); };
const text = (v: unknown, max = 4000) => { if (typeof v !== "string" || !v.trim()) throw bad("The event has no usable content."); return v.trim().slice(0, max); };
const phone = (v: unknown) => { const p = normalisePhone(String(v ?? "")); if (!/^\d{10}$/.test(p)) throw bad("The event has no valid phone number."); return p; };
const mail = (v: unknown) => { const e = String(v ?? "").trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || e.length > 200) throw bad("The event has no valid email address."); return e; };

export const ADAPTERS: Record<string, Adapter> = {
  // The published WhatsApp Cloud API webhook shape and its X-Hub-Signature-256 scheme.
  whatsapp: { provider: "whatsapp-cloud", scheme: "meta",
    parse(p) { const v = p?.entry?.[0]?.changes?.[0]?.value, m = v?.messages?.[0]; return { provider: this.provider, channel: "whatsapp", eventId: text(m?.id, 200), occurredAt: iso(m?.timestamp), kind: "WhatsApp message", body: text(m?.text?.body), contact: { phone: phone(m?.from), name: v?.contacts?.[0]?.profile?.name } }; },
    sample: (c, body, id) => ({ object: "whatsapp_business_account", entry: [{ id: "demo", changes: [{ field: "messages", value: { messaging_product: "whatsapp", contacts: [{ profile: { name: c.name }, wa_id: "91" + c.phone }], messages: [{ id, from: "91" + c.phone, timestamp: String(Math.floor(Date.now() / 1000)), type: "text", text: { body } }] } }] }] }) },
  phone: { provider: "telephony", scheme: "educrm",
    parse(p) { const s = Number(p?.duration_seconds) || 0; return { provider: this.provider, channel: "phone", eventId: text(p?.call_id, 200), occurredAt: iso(p?.started_at), kind: p?.status === "missed" ? "Missed call" : "Incoming call", body: p?.status === "missed" ? "The student called and nobody answered." : `${p?.summary ? text(p.summary) + " " : ""}Call lasted ${Math.floor(s / 60)} min ${s % 60} s.`, contact: { phone: phone(p?.from), name: p?.caller_name } }; },
    sample: (c, body, id) => ({ call_id: id, from: "+91" + c.phone, caller_name: c.name, status: "completed", started_at: now(), duration_seconds: 184, summary: body }) },
  sms: { provider: "sms", scheme: "educrm",
    parse(p) { return { provider: this.provider, channel: "sms", eventId: text(p?.message_id, 200), occurredAt: iso(p?.received_at), kind: "SMS received", body: text(p?.text), contact: { phone: phone(p?.from) } }; },
    sample: (c, body, id) => ({ message_id: id, from: c.phone, text: body, received_at: now() }) },
  email: { provider: "email", scheme: "educrm",
    parse(p) { return { provider: this.provider, channel: "email", eventId: text(p?.message_id, 200), occurredAt: iso(p?.date), kind: "Email received", body: `${p?.subject ? text(p.subject, 200) + "\n" : ""}${text(p?.text)}`, contact: { email: mail(p?.from?.email), name: p?.from?.name } }; },
    sample: (c, body, id) => ({ message_id: id, from: { email: c.email, name: c.name }, subject: "Admission question", text: body, date: now() }) },
  video: { provider: "video", scheme: "educrm",
    parse(p) { return { provider: this.provider, channel: "video", eventId: text(p?.event_id, 200), occurredAt: iso(p?.ended_at), kind: "Video session", body: `${p?.summary ? text(p.summary) + " " : ""}Session lasted ${Number(p?.duration_minutes) || 0} min.`, contact: { email: mail(p?.attendee?.email), name: p?.attendee?.name } }; },
    sample: (c, body, id) => ({ event_id: id, attendee: { email: c.email, name: c.name }, ended_at: now(), duration_minutes: 25, summary: body }) },
};
const secret = (ch: string) => { const s = process.env["WEBHOOK_SECRET_" + ch.toUpperCase()]; if (s) return s; return demo ? derive("webhook-" + ch).toString("hex") : null; };
export const mode = (ch: string) => (["website", "chat", "walk_in"].includes(ch) ? "live" : process.env["WEBHOOK_SECRET_" + ch.toUpperCase()] ? "configured" : demo ? "simulated" : "off");
const hmac = (key: string, v: string) => "sha256=" + crypto.createHmac("sha256", key).update(v).digest("hex");
const tally = (ch: string, outcome: string) => run("INSERT INTO gateway_counters(channel,outcome,n,last_at) VALUES(?,?,1,?) ON CONFLICT(channel,outcome) DO UPDATE SET n=n+1,last_at=excluded.last_at", ch, outcome, now());

export function sign(ch: string, raw: string): Record<string, string> {
  const k = secret(ch)!, ts = String(Math.floor(Date.now() / 1000));
  return ADAPTERS[ch]!.scheme === "meta" ? { "x-hub-signature-256": hmac(k, raw) } : { "x-educrm-timestamp": ts, "x-educrm-signature": hmac(k, ts + "." + raw) };
}
export function receive(ch: string, headers: Record<string, any>, raw: string, ip = "", simulated = false) {
  const a = Object.hasOwn(ADAPTERS, ch) ? ADAPTERS[ch]! : null, k = a && secret(ch);
  if (!a || !k) throw new HttpError(404, "channel_off", "This channel is not connected.");
  const reject = (why: string) => { tally(ch, "rejected"); if (!limited("rej:" + ch + ip, 10, 60_000)) audit({ ...SYSTEM, ip }, { action: "Provider event rejected", targetType: "channel", target: ch, result: "denied", reason: why }); return new HttpError(401, "bad_signature", "The event signature could not be verified."); };
  if (a.scheme === "meta") { if (!safeEqual(String(headers["x-hub-signature-256"] ?? ""), hmac(k, raw))) throw reject("Signature does not match"); }
  else {
    const ts = String(headers["x-educrm-timestamp"] ?? "");
    if (!safeEqual(String(headers["x-educrm-signature"] ?? ""), hmac(k, ts + "." + raw))) throw reject("Signature does not match");
    if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) throw reject("Timestamp is more than five minutes old");
  }
  let p: unknown; try { p = JSON.parse(raw); } catch { throw bad("The event is not valid JSON."); }
  // WhatsApp also posts delivery receipts, which carry no message. Acknowledge and ignore them.
  if (ch === "whatsapp" && !(p as any)?.entry?.[0]?.changes?.[0]?.value?.messages) { tally(ch, "ignored"); return { accepted: true, ignored: true }; }
  const e = a.parse(p), id = uuid();
  const ins = run("INSERT OR IGNORE INTO gateway_events(id,provider,channel,event_id,received_at,status,event_enc,simulated) VALUES(?,?,?,?,?,'accepted',?,?)", id, e.provider, ch, e.eventId, now(), encrypt(JSON.stringify(e)), Number(simulated));
  if (!ins.changes) { tally(ch, "duplicate"); return { accepted: true, duplicate: true }; }
  tally(ch, "accepted");
  const r = processEvent(id);
  return { accepted: true, duplicate: false, ...r };
}
/** Safe to call repeatedly: only unprocessed events are touched, and all writes share one transaction. */
export function processEvent(id: string): { status: string; ref?: string } {
  try {
    return tx(() => {
      const g = get("SELECT * FROM gateway_events WHERE id=? AND status IN ('accepted','retry')", id);
      if (!g) return { status: "skipped" };
      const e: ChannelEvent = JSON.parse(decrypt(g.event_enc)), hits = matchContact(e.contact);
      if (hits.length > 1) { run("UPDATE gateway_events SET status='needs_review', attempts=attempts+1 WHERE id=?", id); return { status: "needs_review" }; }
      const s = hits[0] ?? createLead(SYSTEM, { name: e.contact.name?.slice(0, 80) || "Name not given", phone: e.contact.phone, email: e.contact.email, source: e.channel, channel: e.channel, kind: e.kind, message: e.body, at: now(), simulated: !!g.simulated, gatewayEventId: id });
      if (hits[0]) addInteraction({ studentId: s.id, channel: e.channel, direction: "inbound", kind: e.kind, body: e.body, at: e.occurredAt > now() ? now() : e.occurredAt, simulated: !!g.simulated, gatewayEventId: id });
      run("UPDATE gateway_events SET status='processed', attempts=attempts+1, error=NULL, student_id=? WHERE id=?", s.id, id);
      return { status: "processed", ref: s.ref };
    });
  } catch (err) {
    const n = get("SELECT attempts FROM gateway_events WHERE id=?", id)!.attempts + 1, dead = n >= 5;
    run("UPDATE gateway_events SET status=?, attempts=?, error=?, next_at=? WHERE id=?", dead ? "dead_letter" : "retry", n, String((err as Error).message).slice(0, 200), new Date(Date.now() + 2 ** n * 5000).toISOString(), id);
    if (dead) audit(SYSTEM, { action: "Channel event could not be processed", targetType: "channel", target: id, result: "alert", reason: "Moved to the failed queue after five attempts" });
    return { status: dead ? "dead_letter" : "retry" };
  }
}
function matchContact(c: { phone?: string; email?: string }): Row[] {
  return all("SELECT DISTINCT s.* FROM students s JOIN student_identity d ON d.student_id=s.id WHERE s.merged_into IS NULL AND s.erased_at IS NULL AND ((? IS NOT NULL AND d.phone_bidx=?) OR (? IS NOT NULL AND d.email_bidx=?))",
    ...[c.phone ? blindIndex("phone", c.phone) : null, c.email ? blindIndex("email", c.email) : null].flatMap((x) => [x, x]));
}
export function retryDue() { for (const g of all("SELECT id FROM gateway_events WHERE (status='retry' AND next_at <= ?) OR (status='accepted' AND received_at < ?) LIMIT 50", now(), new Date(Date.now() - 60_000).toISOString())) processEvent(g.id); }
export function unmatched(ctx: Ctx) {
  const mine = scope(ctx.user);
  return all("SELECT id,channel,received_at,event_enc FROM gateway_events WHERE status='needs_review' ORDER BY received_at").map((g) => {
    const e: ChannelEvent = JSON.parse(decrypt(g.event_enc));
    const options = matchContact(e.contact).filter((s) => get(`SELECT 1 FROM students s WHERE s.id=? AND ${mine.sql}`, s.id, ...mine.params));
    return { id: g.id, channel: g.channel, received_at: g.received_at, body: e.body, contact: e.contact.phone ? maskPhone(e.contact.phone) : e.contact.email ? maskEmail(e.contact.email) : "", options: options.map((s) => ({ ref: s.ref, name: s.name })) };
  }).filter((x) => x.options.length);
}
export function linkEvent(ctx: Ctx, id: string, ref: string) {
  const s = studentInScope(ctx, ref);
  return tx(() => {
    const g = get("SELECT * FROM gateway_events WHERE id=? AND status='needs_review'", id); if (!g) throw conflict("This message has already been linked.");
    const e: ChannelEvent = JSON.parse(decrypt(g.event_enc));
    if (!matchContact(e.contact).some((m) => m.id === s.id)) throw bad("That student does not share this contact detail.");
    addInteraction({ studentId: s.id, channel: e.channel, direction: "inbound", kind: e.kind, body: e.body, at: e.occurredAt, simulated: !!g.simulated, gatewayEventId: id });
    run("UPDATE gateway_events SET status='processed', student_id=? WHERE id=?", s.id, id);
    audit(ctx, { action: "Message linked to student", targetType: "student", target: s.ref, reason: `Shared contact detail, ${g.channel}` });
    return { ok: true };
  });
}

// ---------- simulator: builds a real provider payload, signs it, and sends it through receive() ----------
export function simulate(ctx: Ctx, i: { channel: string; ref?: string; body: string; test?: "replay" | "forged" }) {
  if (!demo) throw new HttpError(404, "not_found", "The simulator only exists in demo mode.");
  let c: Row;
  if (i.ref) { const s = studentInScope(ctx, i.ref), d = get("SELECT * FROM student_identity WHERE student_id=?", s.id); c = { name: s.name, phone: d?.phone_enc ? decrypt(d.phone_enc) : null, email: d?.email_enc ? decrypt(d.email_enc) : null }; }
  else { const n = crypto.randomInt(10_000, 99_999); c = { name: `Test Caller ${n}`, phone: "00009" + n, email: `caller${n}@example.test` }; }
  if (["phone", "whatsapp", "sms"].includes(i.channel) && !c.phone) throw bad("This student has no phone number on record.");
  if (["email", "video"].includes(i.channel) && !c.email) throw bad("This student has no email address on record.");
  const raw = JSON.stringify(ADAPTERS[i.channel]!.sample(c, i.body, "sim-" + token(9))), headers = sign(i.channel, raw);
  if (i.test === "forged") { try { receive(i.channel, headers, raw.replace(i.body.slice(0, 1), "#"), ctx.ip, true); } catch (e) { return { accepted: false, message: (e as Error).message }; } }
  const first = receive(i.channel, headers, raw, ctx.ip, true);
  return i.test === "replay" ? { ...first, replay: receive(i.channel, headers, raw, ctx.ip, true) } : first;
}

// ---------- outbound ----------
export function sendMessage(ctx: Ctx, ref: string, i: { channel: Channel; purpose: "admission" | "marketing"; body: string }) {
  const s = studentInScope(ctx, ref);
  if (s.erased_at) throw bad("This student's data has been erased.");
  if (mode(i.channel) === "off") throw bad("This channel is not connected.");
  const pref = currentPreferences(s.id).find((p) => p.channel === i.channel && p.purpose === i.purpose);
  if (pref?.status !== "allowed") {
    audit(ctx, { action: "Message blocked by student preference", targetType: "student", target: s.ref, result: "denied", reason: `${i.channel}, ${i.purpose}` });
    throw new HttpError(403, "opted_out", `This student has not agreed to ${i.purpose === "marketing" ? "promotional" : "admission"} messages on this channel.`);
  }
  const d = get("SELECT * FROM student_identity WHERE student_id=?", s.id);
  if (["whatsapp", "sms"].includes(i.channel) && !d?.phone_enc) throw bad("No phone number is on record.");
  if (i.channel === "email" && !d?.email_enc) throw bad("No email address is on record.");
  if (i.channel === "chat" && !get("SELECT 1 FROM chat_sessions WHERE student_id=? AND expires_at > ?", s.id, now())) throw bad("This student has no open web chat. Use another channel.");
  return tx(() => {
    const live = i.channel === "chat";
    const id = addInteraction({ studentId: s.id, channel: i.channel, direction: "outbound", kind: "Message sent", body: i.body, authorId: ctx.user.id, delivery: live ? "delivered" : "queued", simulated: !live });
    if (!live) run("INSERT INTO outbox(id,interaction_id,channel,status,next_at) VALUES(?,?,?,'queued',?)", uuid(), id, i.channel, now());
    markRead(s.id);
    audit(ctx, { action: "Message sent", targetType: "student", target: s.ref, reason: `${i.channel}, ${i.purpose}` });
    return { ok: true, simulated: !live };
  });
}
export const markRead = (studentId: string) => run("UPDATE interactions SET read_at=? WHERE student_id=? AND read_at IS NULL", now(), studentId);
export type Sender = (job: Row) => void;
/** No provider credentials ship with this product, so the only sender records a simulated delivery. */
export const simulatedSender: Sender = () => { if (!demo) throw new Error("No provider is connected for this channel"); };
export function flushOutbox(send: Sender = simulatedSender) {
  for (const o of all("SELECT * FROM outbox WHERE status='queued' AND next_at <= ? LIMIT 50", now())) {
    try { send(o); tx(() => { run("UPDATE outbox SET status='sent', attempts=attempts+1, error=NULL WHERE id=?", o.id); run("UPDATE interactions SET delivery='sent' WHERE id=?", o.interaction_id); }); }
    catch (e) { const n = o.attempts + 1, dead = n >= 5; tx(() => { run("UPDATE outbox SET status=?, attempts=?, error=?, next_at=? WHERE id=?", dead ? "failed" : "queued", n, String((e as Error).message).slice(0, 200), new Date(Date.now() + 2 ** n * 5000).toISOString(), o.id); if (dead) run("UPDATE interactions SET delivery='failed' WHERE id=?", o.interaction_id); }); }
  }
}
export function logInteraction(ctx: Ctx, ref: string, i: { channel: Channel; direction: "inbound" | "outbound"; body: string; minutes?: number }) {
  const s = studentInScope(ctx, ref);
  const names: Record<string, string> = { phone: "Phone call", walk_in: "Campus visit", video: "Video session" };
  return tx(() => {
    addInteraction({ studentId: s.id, channel: i.channel, direction: i.direction, kind: names[i.channel]!, body: i.body + (i.minutes ? `\nLasted ${i.minutes} min.` : ""), authorId: ctx.user.id, read: true });
    // Speaking with someone in person is a human response, whoever started it.
    if (i.direction === "inbound") { run("UPDATE students SET first_response_at=COALESCE(first_response_at,?) WHERE id=?", now(), s.id); if (s.stage === "new") { run("UPDATE students SET stage='contacted', stage_since=?, version=version+1 WHERE id=?", now(), s.id); run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,'new','contacted','Conversation recorded',?,?)", uuid(), s.id, ctx.user.id, now()); } }
    markRead(s.id);
    audit(ctx, { action: "Conversation recorded", targetType: "student", target: s.ref, reason: i.channel });
    return { ok: true };
  });
}

// ---------- inbox: one row per student, whatever channels they use ----------
export function inbox(ctx: Ctx, q: Record<string, string>) {
  const sc = scope(ctx.user), w = [sc.sql, "s.erased_at IS NULL"], p = [...sc.params];
  if (q.channel) { w.push("EXISTS (SELECT 1 FROM interactions x WHERE x.student_id=s.id AND x.channel=?)"); p.push(q.channel); }
  if (q.view === "unread") w.push("EXISTS (SELECT 1 FROM interactions x WHERE x.student_id=s.id AND x.read_at IS NULL)");
  if (q.view === "unassigned") w.push("s.owner_id IS NULL");
  if (q.q) { w.push("(s.name LIKE ? ESCAPE '\\' OR s.ref LIKE ? ESCAPE '\\')"); const v = `%${q.q.replace(/[\\%_]/g, "\\$&")}%`; p.push(v, v); }
  const total = get(`SELECT COUNT(*) n FROM students s WHERE ${w.join(" AND ")}`, ...p)!.n, page = Math.max(1, Number(q.page) || 1), size = 25;
  const items = all(`SELECT s.ref,s.name,s.stage,s.priority,s.last_interaction_at,u.name AS owner,p.code AS programme,
    (SELECT json_object('channel',i.channel,'direction',i.direction,'body',substr(i.body,1,140),'kind',i.kind) FROM interactions i WHERE i.student_id=s.id ORDER BY i.occurred_at DESC LIMIT 1) AS last,
    (SELECT group_concat(DISTINCT i.channel) FROM interactions i WHERE i.student_id=s.id) AS channels,
    (SELECT COUNT(*) FROM interactions i WHERE i.student_id=s.id AND i.read_at IS NULL) AS unread
    FROM students s LEFT JOIN users u ON u.id=s.owner_id LEFT JOIN programmes p ON p.id=s.programme_id WHERE ${w.join(" AND ")} ORDER BY s.last_interaction_at DESC LIMIT ? OFFSET ?`, ...p, size, (page - 1) * size)
    .map((r) => ({ ...r, last: JSON.parse(r.last ?? "null"), channels: (r.channels ?? "").split(",") }));
  return { items, total, page, pages: Math.max(1, Math.ceil(total / size)), modes: channelModes() };
}
export function readThread(ctx: Ctx, ref: string) { const s = studentInScope(ctx, ref); markRead(s.id); return { ok: true }; }
export const channelModes = () => Object.fromEntries(["website", "chat", "walk_in", "phone", "whatsapp", "sms", "email", "video"].map((c) => [c, mode(c)]));
export function health() {
  const c = all("SELECT * FROM gateway_counters"), n = (ch: string, o: string) => c.find((x) => x.channel === ch && x.outcome === o)?.n ?? 0;
  return {
    channels: Object.entries(channelModes()).map(([ch, m]) => ({ channel: ch, mode: m, accepted: n(ch, "accepted"), duplicate: n(ch, "duplicate"), rejected: n(ch, "rejected"), last_at: c.filter((x) => x.channel === ch).map((x) => x.last_at).sort().at(-1) ?? null })),
    waiting: get("SELECT COUNT(*) n FROM gateway_events WHERE status IN ('accepted','retry')")!.n, review: get("SELECT COUNT(*) n FROM gateway_events WHERE status='needs_review'")!.n, failed: get("SELECT COUNT(*) n FROM gateway_events WHERE status='dead_letter'")!.n,
    outbox: get("SELECT COUNT(*) n FROM outbox WHERE status='queued'")!.n, outboxFailed: get("SELECT COUNT(*) n FROM outbox WHERE status='failed'")!.n,
  };
}

// ---------- first-party public channels: website form and live chat ----------
export function publicEnquiry(ip: string, i: Row, viaChat: boolean) {
  if (limited("pub:" + ip, 8, 600_000)) throw new HttpError(429, "slow_down", "Too many enquiries from this connection. Try again in ten minutes.");
  const ch: Channel = viaChat ? "chat" : "website"; tally(ch, "accepted");
  return tx(() => {
    const hits = matchContact({ phone: i.phone, email: i.email }), message = i.message as string;
    // A returning student continues the same timeline. The visitor is never told that a record exists.
    const same = hits.length === 1 ? hits[0]! : null;
    const s = same ?? createLead({ ...SYSTEM, ip }, { name: i.name, phone: i.phone, email: i.email, programmeId: i.programmeId, campusId: i.campusId, language: i.language, source: ch, channel: ch, kind: viaChat ? "Chat message" : "Website enquiry", message, marketingOk: i.marketingOk, noticeVia: viaChat ? "Web chat" : "Website enquiry form" });
    if (same) addInteraction({ studentId: s.id, channel: ch, direction: "inbound", kind: viaChat ? "Chat message" : "Website enquiry", body: message });
    if (!viaChat) return { received: true };
    const t = token();
    run("INSERT INTO chat_sessions(token_hash,student_id,created_at,expires_at) VALUES(?,?,?,?)", sha256(t), s.id, now(), new Date(Date.now() + 24 * 3600_000).toISOString());
    return { received: true, token: t };
  });
}
const chatSession = (t: string) => { const c = get("SELECT * FROM chat_sessions WHERE token_hash=? AND expires_at > ?", sha256(t), now()); if (!c) throw new HttpError(401, "chat_ended", "This chat has ended. Start a new one."); return c; };
export function chatSend(t: string, body: string) {
  const c = chatSession(t);
  if (limited("chat:" + c.token_hash, 20, 60_000)) throw new HttpError(429, "slow_down", "You are sending messages too quickly.");
  addInteraction({ studentId: c.student_id, channel: "chat", direction: "inbound", kind: "Chat message", body });
  return { ok: true };
}
/** Returns only messages from this chat session, never the rest of the student's history. */
export function chatRead(t: string) {
  const c = chatSession(t);
  return { messages: all("SELECT i.id,i.direction,i.body,i.occurred_at AS at FROM interactions i WHERE i.student_id=? AND i.channel='chat' AND i.occurred_at >= ? ORDER BY i.occurred_at", c.student_id, new Date(Date.parse(c.created_at) - 1000).toISOString()) };
}

// ---------- student demo account ----------
// Demo only. It shows what a student could see of their own case. A real student sign-in would first need to prove
// who they are, for example with a one-time code, and that is not built. The token starts with "p_" and is stored
// hashed with that prefix, so a live chat visitor can never turn their token into this wider view.
const demoStudent = () => { const id = get("SELECT value FROM settings WHERE key='demo_student'")?.value, s = id && get("SELECT id,ref,name,merged_into,erased_at FROM students WHERE id=?", id); return s && !s.erased_at && !s.merged_into ? s : null; };
export const demoStudentName = () => demoStudent()?.name ?? null;
export function openStudentAccount(ip: string) {
  if (limited("portal:" + ip, 30, 600_000)) throw new HttpError(429, "slow_down", "Too many requests.");
  const s = demoStudent(); if (!s) throw new HttpError(404, "not_found", "The student demo account is not available. Start again with fresh data.");
  const t = "p_" + token();
  tx(() => { run("INSERT INTO chat_sessions(token_hash,student_id,created_at,expires_at) VALUES(?,?,?,?)", sha256(t), s.id, now(), new Date(Date.now() + 8 * 3600_000).toISOString()); audit({ ...SYSTEM, ip }, { action: "Student demo account opened", targetType: "student", target: s.ref }); });
  return { token: t };
}
/** Only this student's own case. Internal notes, staff summaries, contact details and other students are never included. */
export function studentView(t: string) {
  if (!t.startsWith("p_")) throw new HttpError(401, "chat_ended", "Sign in again to see your application.");
  const c = chatSession(t), s = get("SELECT s.ref,s.name,s.stage,p.name AS programme,m.name AS campus,u.name AS counsellor FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN campuses m ON m.id=s.campus_id LEFT JOIN users u ON u.id=s.owner_id WHERE s.id=?", c.student_id)!;
  const done = new Set(all("SELECT item FROM application_items WHERE student_id=? AND done=1", c.student_id).map((x) => x.item)), from = get("SELECT MIN(created_at) AS at FROM chat_sessions WHERE student_id=?", c.student_id)!.at;
  return { ...s, checklist: APPLICATION_ITEMS.map((a) => ({ name: a.name, done: done.has(a.id) })), messages: all("SELECT id,direction,body,occurred_at AS at FROM interactions WHERE student_id=? AND channel='chat' AND occurred_at >= ? ORDER BY occurred_at", c.student_id, new Date(Date.parse(from) - 1000).toISOString()) };
}
