// Student records: capture, directory, Student 360, contact reveal, duplicates.
import { all, audit, bad, blindIndex, config, conflict, decrypt, encrypt, get, HttpError, limited, nextNumber, now, run, settings, SYSTEM, tx, uuid, type Ctx, type Row } from "./core";
import { can, scope, studentInScope } from "./policy";
import { workingMinutes } from "./sla";
import { STAGES, TRANSITIONS, APPLICATION_ITEMS } from "./pipeline";

export const CHANNELS = ["phone", "whatsapp", "sms", "email", "website", "chat", "video", "walk_in"] as const;
export type Channel = (typeof CHANNELS)[number];
export const SOURCES = [...CHANNELS, "referral"] as const;
export const LANGUAGES = ["English", "Hindi", "Kannada", "Marathi", "Tamil", "Bengali"] as const;
export const NOTICE_VERSION = "2026-12";

export const normalisePhone = (p: string) => { const d = p.replace(/\D/g, ""); return d.length === 12 && d.startsWith("91") ? d.slice(2) : d.length === 11 && d.startsWith("0") ? d.slice(1) : d; };
export const maskPhone = (p: string) => "•••••• ••" + p.slice(-2);
export const maskEmail = (e: string) => { const [a, d] = e.split("@"); return a![0] + "•••••@" + d; };

export interface NewLead { name: string; phone?: string; email?: string; programmeId?: string | null; campusId?: string | null; source: string; language?: string; message?: string; marketingOk?: boolean; admissionOk?: boolean; channel?: Channel; kind?: string; at?: string; simulated?: boolean; gatewayEventId?: string; noticeVia?: string }

const grams = (s: string) => { const t = " " + s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").sort().join(" ") + " "; return new Set(Array.from({ length: Math.max(0, t.length - 1) }, (_, i) => t.slice(i, i + 2))); };
export function similarity(a: string, b: string) { const x = grams(a), y = grams(b); let n = 0; for (const g of x) if (y.has(g)) n++; return (2 * n) / (x.size + y.size || 1); }

export function findDuplicates(i: { name: string; phone?: string; email?: string; programmeId?: string | null }, excludeId = ""): { student: Row; score: number; reasons: string[] }[] {
  const found = new Map<string, { student: Row; score: number; reasons: string[] }>();
  const add = (s: Row, score: number, reason: string) => { const f = found.get(s.id); if (f) { f.score = Math.min(99, Math.max(f.score, score) + 4); f.reasons.push(reason); } else found.set(s.id, { student: s, score, reasons: [reason] }); };
  const live = "s.merged_into IS NULL AND s.erased_at IS NULL AND s.id <> ?";
  if (i.phone) for (const s of all(`SELECT s.* FROM students s JOIN student_identity d ON d.student_id=s.id WHERE d.phone_bidx=? AND ${live}`, blindIndex("phone", i.phone), excludeId)) add(s, 90, "Same phone number");
  if (i.email) for (const s of all(`SELECT s.* FROM students s JOIN student_identity d ON d.student_id=s.id WHERE d.email_bidx=? AND ${live}`, blindIndex("email", i.email), excludeId)) add(s, 90, "Same email address");
  for (const s of all(`SELECT s.* FROM students s WHERE ${live}`, excludeId)) {
    const sim = similarity(i.name, s.name);
    if (sim >= 0.82 && (found.has(s.id) || (i.programmeId && s.programme_id === i.programmeId))) add(s, Math.round(sim * 70), sim > 0.99 ? "Same name" : "Very similar name");
  }
  return [...found.values()].sort((a, b) => b.score - a.score).slice(0, 5);
}

export function createLead(ctx: Ctx, i: NewLead): Row {
  return tx(() => {
    const id = uuid(), at = i.at ?? now(), ref = `EDU-${26000 + nextNumber("student")}`;
    run(`INSERT INTO students(id,ref,name,programme_id,campus_id,source,language,stage,stage_since,last_interaction_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'new',?,?,?,?)`,
      id, ref, i.name, i.programmeId ?? null, i.campusId ?? null, i.source, i.language ?? "English", at, at, at, at);
    setIdentity(id, i.phone, i.email);
    run("INSERT INTO stage_history(id,student_id,to_stage,by_user,at) VALUES(?,?,'new',?,?)", uuid(), id, ctx.user.id || null, at);
    for (const item of APPLICATION_ITEMS) run("INSERT INTO application_items(student_id,item) VALUES(?,?)", id, item.id);
    addInteraction({ studentId: id, channel: i.channel ?? (i.source === "referral" ? "walk_in" : (i.source as Channel)), direction: "inbound", kind: i.kind ?? "Enquiry received", body: i.message || "New enquiry.", at, simulated: i.simulated, gatewayEventId: i.gatewayEventId });
    const src = i.noticeVia ?? (ctx.user.id ? "Recorded by staff at capture" : "Student contacted us first");
    for (const ch of ["phone", "whatsapp", "sms", "email", "chat", "video"]) {
      run("INSERT INTO preferences(student_id,channel,purpose,status,source,recorded_by,recorded_at) VALUES(?,?,'admission',?,?,?,?)", id, ch, i.admissionOk === false ? "opted_out" : "allowed", src, ctx.user.id || null, at);
      run("INSERT INTO preferences(student_id,channel,purpose,status,source,recorded_by,recorded_at) VALUES(?,?,'marketing',?,?,?,?)", id, ch, i.marketingOk ? "allowed" : "opted_out", src, ctx.user.id || null, at);
    }
    if (i.noticeVia) run("INSERT INTO notices(id,student_id,version,language,given_via,at) VALUES(?,?,?,?,?,?)", uuid(), id, NOTICE_VERSION, i.language ?? "English", i.noticeVia, at);
    for (const d of findDuplicates(i, id)) run("INSERT OR IGNORE INTO duplicates(id,student_id,candidate_id,score,reasons,created_at) VALUES(?,?,?,?,?,?)", uuid(), id, d.student.id, d.score, JSON.stringify(d.reasons), at);
    audit(ctx, { action: "Student record created", targetType: "student", target: ref, reason: `Source: ${i.source}`, at });
    return get("SELECT * FROM students WHERE id=?", id)!;
  });
}
export function setIdentity(id: string, phone?: string | null, email?: string | null) {
  run(`INSERT INTO student_identity(student_id,phone_enc,email_enc,phone_bidx,email_bidx,phone_mask,email_mask) VALUES(?,?,?,?,?,?,?)
    ON CONFLICT(student_id) DO UPDATE SET phone_enc=excluded.phone_enc,email_enc=excluded.email_enc,phone_bidx=excluded.phone_bidx,email_bidx=excluded.email_bidx,phone_mask=excluded.phone_mask,email_mask=excluded.email_mask`,
    id, phone ? encrypt(phone) : null, email ? encrypt(email) : null, phone ? blindIndex("phone", phone) : null, email ? blindIndex("email", email) : null, phone ? maskPhone(phone) : null, email ? maskEmail(email) : null);
}

export interface NewInteraction { studentId: string; channel: Channel; direction: "inbound" | "outbound"; kind: string; body: string; at?: string; authorId?: string | null; delivery?: string | null; simulated?: boolean; gatewayEventId?: string | null; read?: boolean }
export function addInteraction(i: NewInteraction): string {
  const id = uuid(), at = i.at ?? now();
  run("INSERT INTO interactions(id,student_id,channel,direction,kind,body,author_id,occurred_at,read_at,delivery,simulated,gateway_event_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
    id, i.studentId, i.channel, i.direction, i.kind, i.body, i.authorId ?? null, at, i.direction === "outbound" || i.read ? at : null, i.delivery ?? null, Number(!!i.simulated), i.gatewayEventId ?? null);
  run("UPDATE students SET last_interaction_at=MAX(last_interaction_at,?) WHERE id=?", at, i.studentId);
  // The first human reply stops the response clock and moves a new enquiry to "contacted".
  if (i.direction === "outbound" && i.authorId) {
    const s = get("SELECT * FROM students WHERE id=?", i.studentId)!;
    if (!s.first_response_at) run("UPDATE students SET first_response_at=? WHERE id=?", at, s.id);
    if (s.stage === "new") {
      run("UPDATE students SET stage='contacted', stage_since=?, version=version+1, updated_at=? WHERE id=?", at, at, s.id);
      run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,'new','contacted','First reply sent',?,?)", uuid(), s.id, i.authorId, at);
    }
  }
  return id;
}

// ---------- directory ----------
const LIST_COLS = `s.id,s.ref,s.name,s.stage,s.stage_since,s.priority,s.source,s.language,s.created_at,s.last_interaction_at,s.first_response_at,s.version,s.erased_at,p.code AS programme,c.name AS campus,u.name AS owner,u.id AS owner_id,d.phone_mask,
  (SELECT MIN(due_at) FROM followups f WHERE f.student_id=s.id AND f.status='open') AS next_due,
  (SELECT COUNT(*) FROM interactions i WHERE i.student_id=s.id AND i.direction='inbound' AND i.read_at IS NULL) AS unread`;
const LIST_FROM = `FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN campuses c ON c.id=s.campus_id LEFT JOIN users u ON u.id=s.owner_id LEFT JOIN student_identity d ON d.student_id=s.id`;
const SORT: Record<string, string> = { name: "s.name COLLATE NOCASE", created: "s.created_at", last: "s.last_interaction_at", stage: `CASE s.stage ${STAGES.map((x, i) => `WHEN '${x.id}' THEN ${i}`).join(" ")} END`, due: "COALESCE((SELECT MIN(due_at) FROM followups f WHERE f.student_id=s.id AND f.status='open'),'9999')" };

export function listStudents(ctx: Ctx, q: Record<string, string>) {
  const sc = scope(ctx.user), w = [sc.sql], p = [...sc.params];
  if (q.q) { w.push("(s.name LIKE ? ESCAPE '\\' OR s.ref LIKE ? ESCAPE '\\')"); const v = `%${q.q.replace(/[\\%_]/g, "\\$&")}%`; p.push(v, v); }
  for (const [k, col] of [["programme", "p.code"], ["campus", "c.name"], ["stage", "s.stage"], ["source", "s.source"]] as const) if (q[k]) { w.push(`${col} = ?`); p.push(q[k]); }
  if (q.owner === "none") w.push("s.owner_id IS NULL"); else if (q.owner) { w.push("s.owner_id = ?"); p.push(q.owner); }
  if (q.followup === "overdue") { w.push("EXISTS (SELECT 1 FROM followups f WHERE f.student_id=s.id AND f.status='open' AND f.due_at < ?)"); p.push(now()); }
  if (q.followup === "none") w.push("s.stage NOT IN ('enrolled','closed') AND NOT EXISTS (SELECT 1 FROM followups f WHERE f.student_id=s.id AND f.status='open')");
  const size = Math.min(config.pageMax, Math.max(1, Number(q.size) || 15)), where = w.join(" AND ");
  const total = get(`SELECT COUNT(*) n ${LIST_FROM} WHERE ${where}`, ...p)!.n, pages = Math.max(1, Math.ceil(total / size)), page = Math.min(pages, Math.max(1, Number(q.page) || 1));
  const items = all(`SELECT ${LIST_COLS} ${LIST_FROM} WHERE ${where} ORDER BY ${SORT[q.sort ?? ""] ?? SORT.last} ${q.dir === "asc" ? "ASC" : "DESC"}, s.ref LIMIT ? OFFSET ?`, ...p, size, (page - 1) * size);
  return { items: items.map(({ id, ...r }) => r), total, page, pages, size };
}

/** Rule-based prompt for the counsellor. Not AI: each rule is visible in the reason text. */
export function nextAction(s: Row, x: { unread: Row[]; openFollowup?: Row; missing: number }): { title: string; reason: string; tone: "urgent" | "normal" | "done" } {
  const st = settings();
  if (["enrolled", "closed"].includes(s.stage)) return { title: "No action needed", reason: `This case is ${s.stage}.`, tone: "done" };
  if (!s.first_response_at) {
    const used = workingMinutes(Date.parse(s.created_at), Date.now(), st.hours), left = st.firstResponseMinutes - used;
    return { title: "Make first contact", reason: left >= 0 ? `${left} working minutes left in the ${st.firstResponseMinutes}-minute target.` : `The ${st.firstResponseMinutes}-minute target passed ${-left} working minutes ago.`, tone: left < 15 ? "urgent" : "normal" };
  }
  if (x.unread.length) return { title: "Reply to the latest message", reason: `${x.unread.length} unread message${x.unread.length > 1 ? "s" : ""} waiting.`, tone: "urgent" };
  if (x.openFollowup && x.openFollowup.due_at < now()) return { title: `Complete the overdue ${String(x.openFollowup.type).toLowerCase()}`, reason: "A follow-up is past its due time.", tone: "urgent" };
  if (s.stage === "application_started" && x.missing) return { title: "Collect the missing application items", reason: `${x.missing} of ${APPLICATION_ITEMS.length} items are outstanding.`, tone: "normal" };
  if (!x.openFollowup) return { title: "Schedule the next follow-up", reason: "This active case has nothing planned.", tone: "normal" };
  return { title: "On track", reason: "A follow-up is already planned.", tone: "done" };
}

// Re-reading the same profile within two minutes (screen refresh, live chat) is one view, not many.
const lastView = new Map<string, number>();
export function student360(ctx: Ctx, ref: string) {
  const vk = ctx.user.id + "|" + ref, repeat = Date.now() - (lastView.get(vk) ?? 0) < 120_000;
  if (!repeat && limited("profile:" + ctx.user.id, config.profilesPerHour, 3600_000)) {
    audit(ctx, { action: "Unusual volume of profile views", targetType: "student", target: ref, result: "alert", reason: `More than ${config.profilesPerHour} profiles in an hour` });
    throw new HttpError(429, "volume_limit", "You have opened an unusually high number of profiles. IT security has been notified; try again later.");
  }
  const s = studentInScope(ctx, ref);
  if (!repeat) { if (lastView.size > 5000) lastView.clear(); lastView.set(vk, Date.now()); audit(ctx, { action: "Student profile viewed", targetType: "student", target: s.ref }); }
  const row = get(`SELECT ${LIST_COLS}, d.email_mask, p.name AS programme_name, s.programme_id, s.campus_id, s.legal_hold ${LIST_FROM} WHERE s.id=?`, s.id)!;
  const timeline = all(`SELECT i.id,i.channel,i.direction,i.kind,i.body,i.occurred_at,i.read_at,i.delivery,i.simulated,u.name AS author FROM interactions i LEFT JOIN users u ON u.id=i.author_id WHERE i.student_id=? ORDER BY i.occurred_at DESC LIMIT 200`, s.id);
  const followups = all(`SELECT f.*,u.name AS owner FROM followups f LEFT JOIN users u ON u.id=f.owner_id WHERE f.student_id=? ORDER BY f.status='open' DESC, f.due_at DESC`, s.id);
  const application = all("SELECT item,done,updated_at FROM application_items WHERE student_id=?", s.id);
  const { id, ...pub } = row;
  return {
    student: pub, timeline, followups,
    application: APPLICATION_ITEMS.map((a) => ({ ...a, ...(application.find((x) => x.item === a.id) ?? { done: 0 }) })),
    next: nextAction(s, { unread: timeline.filter((t) => t.direction === "inbound" && !t.read_at), openFollowup: followups.filter((f) => f.status === "open").sort((a, b) => (a.due_at < b.due_at ? -1 : 1))[0], missing: application.filter((a) => !a.done).length }),
    notes: all("SELECT n.id,n.body,n.at,u.name AS author FROM notes n JOIN users u ON u.id=n.author_id WHERE n.student_id=? ORDER BY n.at DESC", s.id),
    stages: all("SELECT h.from_stage,h.to_stage,h.reason,h.at,u.name AS by FROM stage_history h LEFT JOIN users u ON u.id=h.by_user WHERE h.student_id=? ORDER BY h.at DESC", s.id),
    assignments: all("SELECT a.mode,a.reason,a.at,t.name AS to_user,f.name AS from_user,b.name AS by FROM assignments a JOIN users t ON t.id=a.to_user LEFT JOIN users f ON f.id=a.from_user LEFT JOIN users b ON b.id=a.by_user WHERE a.student_id=? ORDER BY a.at DESC", s.id),
    preferences: currentPreferences(s.id),
    notice: get("SELECT version,language,given_via,at FROM notices WHERE student_id=? ORDER BY at DESC LIMIT 1", s.id) ?? null,
    audit: all("SELECT at,actor,action,result,reason FROM audit_events WHERE target=? ORDER BY seq DESC LIMIT 30", s.ref),
    transitions: allowedMoves(ctx, s), reassignRequest: get("SELECT id,reason,at FROM reassign_requests WHERE student_id=? AND status='open'", s.id) ?? null,
  };
}
export const allowedMoves = (ctx: Ctx, s: Row) => (TRANSITIONS[s.stage] ?? []).filter((t) => !t.leadOnly || ctx.user.role === "team_lead").map(({ to, needsReason, schedule }) => ({ to, needsReason: !!needsReason, schedule: !!schedule }));
export const currentPreferences = (id: string) => all(`SELECT channel,purpose,status,source,recorded_at FROM preferences WHERE id IN (SELECT MAX(id) FROM preferences WHERE student_id=? GROUP BY channel,purpose) ORDER BY channel,purpose`, id);

export function updateStudent(ctx: Ctx, ref: string, i: { version: number; name?: string; programmeId?: string; campusId?: string; language?: string; priority?: string }) {
  const s = studentInScope(ctx, ref);
  if (s.version !== i.version) throw conflict();
  const map: Record<string, string> = { name: "name", programmeId: "programme_id", campusId: "campus_id", language: "language", priority: "priority" };
  const changed = Object.entries(map).filter(([k, col]) => (i as Row)[k] !== undefined && (i as Row)[k] !== s[col]);
  if (!changed.length) return { version: s.version };
  tx(() => {
    run(`UPDATE students SET ${changed.map(([, col]) => col + "=?").join(",")}, version=version+1, updated_at=? WHERE id=?`, ...changed.map(([k]) => (i as Row)[k]), now(), s.id);
    audit(ctx, { action: "Student record updated", targetType: "student", target: s.ref, reason: "Fields: " + changed.map(([, c]) => c.replace("_id", "")).join(", ") });
  });
  return { version: s.version + 1 };
}
export function revealContact(ctx: Ctx, ref: string, field: "phone" | "email", purpose: string) {
  const s = studentInScope(ctx, ref);
  if (limited("reveal:" + ctx.user.id, config.revealPerHour, 3600_000)) {
    audit(ctx, { action: "Contact reveal limit reached", targetType: "student", target: s.ref, result: "alert", reason: `More than ${config.revealPerHour} reveals in an hour` });
    throw new HttpError(429, "reveal_limit", `You can reveal ${config.revealPerHour} contacts an hour. IT security has been notified.`);
  }
  const d = get("SELECT * FROM student_identity WHERE student_id=?", s.id);
  if (!d?.[field + "_enc"]) throw bad(`No ${field} is on record for this student.`);
  audit(ctx, { action: "Contact details revealed", targetType: "student", target: s.ref, reason: `${field}: ${purpose}` });
  return { value: decrypt(d[field + "_enc"]), hideAfterSeconds: 30 };
}

// ---------- duplicates ----------
export function listDuplicates(ctx: Ctx) {
  const mine = scope(ctx.user);
  const pick = "json_object('ref',X.ref,'name',X.name,'stage',X.stage,'programme',(SELECT code FROM programmes WHERE id=X.programme_id),'owner',(SELECT name FROM users WHERE id=X.owner_id),'created_at',X.created_at,'source',X.source,'phone',(SELECT phone_mask FROM student_identity WHERE student_id=X.id),'email',(SELECT email_mask FROM student_identity WHERE student_id=X.id))";
  return all(`SELECT q.id,q.score,q.reasons,q.created_at,${pick.replaceAll("X.", "s.")} AS a,${pick.replaceAll("X.", "c.")} AS b FROM duplicates q JOIN students s ON s.id=q.student_id JOIN students c ON c.id=q.candidate_id
    WHERE q.status='open' AND c.merged_into IS NULL AND ${mine.sql} AND (c.owner_id IS NULL OR c.owner_id IN (SELECT id FROM users WHERE team_id=?)) ORDER BY q.score DESC`, ...mine.params, ctx.user.team_id)
    .map((r) => ({ ...r, reasons: JSON.parse(r.reasons), a: JSON.parse(r.a), b: JSON.parse(r.b) }));
}
export function resolveDuplicate(ctx: Ctx, id: string, decision: "merge" | "distinct", reason: string) {
  if (!listDuplicates(ctx).some((d) => (d as Row).id === id)) throw conflict("This pair has already been reviewed, or is outside your team.");
  tx(() => {
    const d = get("SELECT * FROM duplicates WHERE id=?", id)!, a = get("SELECT * FROM students WHERE id=?", d.student_id)!, b = get("SELECT * FROM students WHERE id=?", d.candidate_id)!;
    if (decision === "merge") {
      // Keep the older record; move the newer record's history onto it.
      const [keep, gone] = a.created_at < b.created_at ? [a, b] : [b, a];
      for (const t of ["interactions", "followups", "notes", "privacy_requests", "chat_sessions"]) run(`UPDATE ${t} SET student_id=? WHERE student_id=?`, keep.id, gone.id);
      const k = get("SELECT * FROM student_identity WHERE student_id=?", keep.id), g = get("SELECT * FROM student_identity WHERE student_id=?", gone.id);
      if (k && g) for (const f of ["phone", "email"]) if (!k[f + "_enc"] && g[f + "_enc"]) run(`UPDATE student_identity SET ${f}_enc=?,${f}_bidx=?,${f}_mask=? WHERE student_id=?`, g[f + "_enc"], g[f + "_bidx"], g[f + "_mask"], keep.id);
      run("DELETE FROM student_identity WHERE student_id=?", gone.id);
      // An opt-out on either record survives the merge.
      for (const p of currentPreferences(gone.id)) if (p.status === "opted_out") run("INSERT INTO preferences(student_id,channel,purpose,status,source,recorded_by,recorded_at) VALUES(?,?,?,?,?,?,?)", keep.id, p.channel, p.purpose, p.status, `Carried over from ${gone.ref}`, ctx.user.id, now());
      const first = [keep.first_response_at, gone.first_response_at].filter(Boolean).sort()[0] ?? null;
      run("UPDATE students SET last_interaction_at=MAX(last_interaction_at,?), first_response_at=?, programme_id=COALESCE(programme_id,?), campus_id=COALESCE(campus_id,?), legal_hold=MAX(legal_hold,?), version=version+1, updated_at=? WHERE id=?", gone.last_interaction_at, first, gone.programme_id, gone.campus_id, gone.legal_hold, now(), keep.id);
      run("UPDATE students SET merged_into=?, owner_id=NULL, version=version+1, updated_at=? WHERE id=?", keep.id, now(), gone.id);
      run("UPDATE reassign_requests SET status='declined', resolved_by=?, resolved_at=? WHERE student_id=? AND status='open'", ctx.user.id, now(), gone.id);
      run("UPDATE duplicates SET status='merged', resolved_by=?, resolved_at=?, resolution='Other record was merged' WHERE status='open' AND (student_id=? OR candidate_id=?)", ctx.user.id, now(), gone.id, gone.id);
      audit(ctx, { action: "Duplicate records merged", targetType: "student", target: keep.ref, reason: `${gone.ref} merged in. ${reason}` });
    } else audit(ctx, { action: "Duplicate dismissed", targetType: "student", target: a.ref, reason: `Different person from ${b.ref}. ${reason}` });
    run("UPDATE duplicates SET status=?, resolved_by=?, resolved_at=?, resolution=? WHERE id=?", decision === "merge" ? "merged" : "distinct", ctx.user.id, now(), reason, id);
  });
  return { ok: true };
}
/** What a counsellor sees before saving: matches in scope are named, others are only counted. */
export function previewDuplicates(ctx: Ctx, i: { name: string; phone?: string; email?: string; programmeId?: string | null }) {
  const sc = scope(ctx.user);
  return findDuplicates(i).map((d) => {
    const visible = get(`SELECT 1 FROM students s WHERE s.id=? AND ${sc.sql}`, d.student.id, ...sc.params);
    return visible ? { ref: d.student.ref, name: d.student.name, score: d.score, reasons: d.reasons } : { ref: null, name: "A record outside your scope", score: d.score, reasons: d.reasons };
  });
}
export function savePreference(ctx: Ctx, ref: string, i: { channel: string; purpose: string; status: string; source: string }, s = studentInScope(ctx, ref)) {
  tx(() => {
    run("INSERT INTO preferences(student_id,channel,purpose,status,source,recorded_by,recorded_at) VALUES(?,?,?,?,?,?,?)", s.id, i.channel, i.purpose, i.status, i.source, ctx.user.id || null, now());
    audit(ctx, { action: "Communication preference changed", targetType: "student", target: s.ref, reason: `${i.channel}, ${i.purpose}: ${i.status === "allowed" ? "allowed" : "opted out"}. ${i.source}` });
  });
  return { preferences: currentPreferences(s.id) };
}
export function addNote(ctx: Ctx, ref: string, body: string) {
  const s = studentInScope(ctx, ref);
  tx(() => { run("INSERT INTO notes(id,student_id,author_id,body,at) VALUES(?,?,?,?,?)", uuid(), s.id, ctx.user.id, body, now()); audit(ctx, { action: "Counselling note added", targetType: "student", target: s.ref }); });
  return { ok: true };
}
export { can, SYSTEM };
