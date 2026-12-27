// Preferences and student data requests. Completing a request changes the data, not just a label.
import { all, audit, bad, conflict, decrypt, get, nextNumber, notFound, now, run, settings, tx, uuid, type Ctx, type Row } from "./core";
import { can, studentInScope } from "./policy";
import { currentPreferences, normalisePhone, savePreference, setIdentity } from "./students";

const COLS = `r.id,r.ref,r.type,r.detail,r.status,r.identity_verified,r.received_at,r.due_at,r.closed_at,r.resolution,r.version,o.name AS owner,s.ref AS student_ref,s.name AS student_name,s.legal_hold,s.erased_at`;
const FROM = `FROM privacy_requests r JOIN students s ON s.id=r.student_id LEFT JOIN users o ON o.id=r.owner_id`;
const event = (id: string, what: string, by: string | null, at = now()) => run("INSERT INTO privacy_events(id,request_id,what,by_user,at) VALUES(?,?,?,?,?)", uuid(), id, what, by, at);

export function createRequest(ctx: Ctx, i: { studentRef: string; type: string; detail: string; at?: string }) {
  const s = can(ctx.user, "privacy.manage") ? get("SELECT * FROM students WHERE ref=? AND merged_into IS NULL", i.studentRef.trim().toUpperCase()) : studentInScope(ctx, i.studentRef);
  if (!s) throw bad("No student has that reference.", { studentRef: "Not found" });
  if (s.erased_at) throw bad("This student's data has already been erased.");
  if (get("SELECT 1 FROM privacy_requests WHERE student_id=? AND type=? AND status IN ('received','in_review')", s.id, i.type)) throw conflict("An open request of this type already exists for this student.");
  return tx(() => {
    const id = uuid(), at = i.at ?? now(), ref = `PR-${1000 + nextNumber("privacy")}`;
    run("INSERT INTO privacy_requests(id,ref,student_id,type,detail,received_at,due_at) VALUES(?,?,?,?,?,?,?)", id, ref, s.id, i.type, i.detail, at, new Date(Date.parse(at) + settings().privacyDays * 86_400_000).toISOString());
    event(id, "Request received", ctx.user.id || null, at);
    audit(ctx, { action: "Privacy request opened", targetType: "student", target: s.ref, reason: `${ref}: ${{ access: "copy of data", correction: "correction", erasure: "erasure", opt_out: "stop promotional messages" }[i.type]}`, at });
    return { ref };
  });
}
export function listRequests(q: Record<string, string>) {
  const open = q.view !== "closed";
  return { items: all(`SELECT ${COLS} ${FROM} WHERE r.status ${open ? "IN" : "NOT IN"} ('received','in_review') ORDER BY ${open ? "r.due_at" : "r.closed_at DESC"} LIMIT 100`), counts: { open: get("SELECT COUNT(*) n FROM privacy_requests WHERE status IN ('received','in_review')")!.n, closed: get("SELECT COUNT(*) n FROM privacy_requests WHERE status NOT IN ('received','in_review')")!.n, late: get("SELECT COUNT(*) n FROM privacy_requests WHERE status IN ('received','in_review') AND due_at < ?", now())!.n }, privacyDays: settings().privacyDays };
}
const find = (ref: string) => { const r = get(`SELECT ${COLS},r.student_id ${FROM} WHERE r.ref=?`, ref); if (!r) throw notFound(); return r; };
export function readRequest(ctx: Ctx, ref: string) {
  const r = find(ref);
  audit(ctx, { action: "Privacy request viewed", targetType: "student", target: r.student_ref, reason: r.ref });
  const { student_id, ...pub } = r;
  return { request: pub, preferences: currentPreferences(student_id), notices: all("SELECT version,language,given_via,at FROM notices WHERE student_id=? ORDER BY at DESC", student_id), history: all("SELECT e.what,e.at,u.name AS by FROM privacy_events e LEFT JOIN users u ON u.id=e.by_user WHERE e.request_id=? ORDER BY e.at DESC", r.id) };
}
export function advanceRequest(ctx: Ctx, ref: string, i: { action: "take" | "verify" | "complete" | "decline"; version: number; resolution?: string; correction?: { field: "name" | "phone" | "email"; value: string } }) {
  const r = find(ref);
  if (r.version !== i.version) throw conflict();
  if (!["received", "in_review"].includes(r.status)) throw conflict("This request is already closed.");
  return tx(() => {
    const bump = (sql: string, ...p: any[]) => run(`UPDATE privacy_requests SET ${sql}, version=version+1 WHERE id=?`, ...p, r.id);
    let result: Row = {};
    if (i.action === "take") { bump("owner_id=?, status='in_review'", ctx.user.id); event(r.id, `${ctx.user.name} took ownership`, ctx.user.id); }
    else if (i.action === "verify") { bump("identity_verified=1, status='in_review', owner_id=COALESCE(owner_id,?)", ctx.user.id); event(r.id, "Requester's identity confirmed", ctx.user.id); }
    else {
      if (!i.resolution) throw bad("Record how the request was resolved.", { resolution: "Required" });
      if (i.action === "complete") {
        if (!r.identity_verified) throw bad("Confirm the requester's identity first.");
        result = fulfil(ctx, r, i.correction);
      }
      bump("status=?, resolution=?, closed_at=?, owner_id=COALESCE(owner_id,?)", i.action === "complete" ? "completed" : "declined", i.resolution, now(), ctx.user.id);
      event(r.id, `${i.action === "complete" ? "Completed" : "Declined"}: ${i.resolution}`, ctx.user.id);
    }
    audit(ctx, { action: { take: "Privacy request assigned", verify: "Requester identity confirmed", complete: "Privacy request completed", decline: "Privacy request declined" }[i.action], targetType: "student", target: r.student_ref, reason: r.ref });
    return { ok: true, ...result };
  });
}
function fulfil(ctx: Ctx, r: Row, c?: { field: string; value: string }): Row {
  const id = r.student_id, d = get("SELECT * FROM student_identity WHERE student_id=?", id);
  if (r.type === "access") return { copy: accessCopy(id, d) };
  if (r.type === "opt_out") { for (const p of currentPreferences(id)) if (p.status === "allowed" && p.purpose === "marketing") savePreference(ctx, r.student_ref, { channel: p.channel, purpose: p.purpose, status: "opted_out", source: r.ref }, { id, ref: r.student_ref }); return {}; }
  if (r.type === "correction") {
    if (!c) throw bad("Enter the corrected value.", { value: "Required" });
    const v = c.value.trim();
    if (c.field === "name") { if (v.length < 2) throw bad("Enter the full name.", { value: "Too short" }); run("UPDATE students SET name=?, version=version+1, updated_at=? WHERE id=?", v, now(), id); }
    else {
      const ph = normalisePhone(v);
      if (c.field === "phone" && !/^\d{10}$/.test(ph)) throw bad("Enter a 10-digit phone number.", { value: "Not a valid phone number" });
      if (c.field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw bad("Enter a valid email address.", { value: "Not a valid email address" });
      setIdentity(id, c.field === "phone" ? ph : d?.phone_enc && decrypt(d.phone_enc), c.field === "email" ? v.toLowerCase() : d?.email_enc && decrypt(d.email_enc));
    }
    return {};
  }
  if (r.legal_hold) throw bad("This record is under a legal hold, so it cannot be erased. Decline the request and explain why.");
  // Erasure removes identifiers and free text but keeps anonymous counts, so reports stay correct.
  const t = now();
  run("DELETE FROM student_identity WHERE student_id=?", id);
  run("UPDATE students SET name='Erased student', stage=CASE WHEN stage IN ('enrolled') THEN stage ELSE 'closed' END, erased_at=?, version=version+1, updated_at=? WHERE id=?", t, t, id);
  run("UPDATE interactions SET body='Erased at the student''s request.', read_at=COALESCE(read_at,?) WHERE student_id=?", t, id);
  run("DELETE FROM notes WHERE student_id=?", id); run("DELETE FROM chat_sessions WHERE student_id=?", id);
  run("UPDATE gateway_events SET event_enc='' WHERE student_id=?", id);
  run("UPDATE followups SET note=NULL, status=CASE WHEN status='open' THEN 'cancelled' ELSE status END WHERE student_id=?", id);
  run("UPDATE duplicates SET status='distinct', resolution='Record erased', resolved_at=? WHERE status='open' AND (student_id=? OR candidate_id=?)", t, id, id);
  run("UPDATE reassign_requests SET status='declined', resolved_at=? WHERE status='open' AND student_id=?", t, id);
  for (const m of all("SELECT id FROM students WHERE merged_into=?", id)) run("UPDATE students SET name='Erased student', erased_at=? WHERE id=?", t, m.id);
  return {};
}
function accessCopy(id: string, d?: Row): Row {
  const s = get("SELECT s.*,p.name AS programme,c.name AS campus FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN campuses c ON c.id=s.campus_id WHERE s.id=?", id)!;
  return {
    reference: s.ref, name: s.name, phone: d?.phone_enc ? decrypt(d.phone_enc) : null, email: d?.email_enc ? decrypt(d.email_enc) : null, programme: s.programme, campus: s.campus, language: s.language, source: s.source, stage: s.stage, received: s.created_at,
    preferences: currentPreferences(id).map((p) => `${p.channel}, ${p.purpose}: ${p.status}`), messages: all("SELECT occurred_at,channel,direction,body FROM interactions WHERE student_id=? ORDER BY occurred_at", id), notes: all("SELECT at,body FROM notes WHERE student_id=? ORDER BY at", id),
  };
}
