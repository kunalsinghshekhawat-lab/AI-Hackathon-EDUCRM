// Explainable allocation: hard filters decide who is eligible, a visible workload score decides who is best.
import { all, audit, bad, conflict, get, now, run, settings, tx, uuid, type Ctx, type Row } from "./core";
import { scope, studentInScope } from "./policy";
import { workingMinutes } from "./sla";

export interface Candidate { id: string; name: string; eligible: boolean; blockers: string[]; active: number; capacity: number; overdue: number; awaiting: number; score: number; parts: { workload: number; overdue: number; awaiting: number } }
export const WEIGHTS = { workload: 60, overdue: 20, awaiting: 20 };

export function candidatesFor(s: Row, teamId: string | null): Candidate[] {
  const t = now(), st = settings();
  return all("SELECT * FROM users WHERE role='counsellor' AND active=1 AND team_id=? ORDER BY name", teamId).map((u) => {
    const blockers: string[] = [];
    if (!u.available) blockers.push("Marked as unavailable");
    if (s.programme_id && !get("SELECT 1 FROM user_programmes WHERE user_id=? AND programme_id=?", u.id, s.programme_id)) blockers.push("Does not cover this programme");
    if (s.campus_id && !get("SELECT 1 FROM user_campuses WHERE user_id=? AND campus_id=?", u.id, s.campus_id)) blockers.push("Does not cover this campus");
    if (!get("SELECT 1 FROM user_languages WHERE user_id=? AND language=?", u.id, s.language)) blockers.push(`Does not speak ${s.language}`);
    const c = get("SELECT reason FROM user_conflicts WHERE user_id=? AND student_id=?", u.id, s.id); if (c) blockers.push(`Conflict of interest: ${c.reason}`);
    const active = get("SELECT COUNT(*) n FROM students WHERE owner_id=? AND stage NOT IN ('enrolled','closed')", u.id)!.n;
    if (active >= u.capacity) blockers.push("At full capacity");
    const overdue = get("SELECT COUNT(*) n FROM followups WHERE owner_id=? AND status='open' AND due_at < ?", u.id, t)!.n;
    const awaiting = all("SELECT created_at FROM students WHERE owner_id=? AND first_response_at IS NULL AND stage='new'", u.id).filter((x) => workingMinutes(Date.parse(x.created_at), Date.now(), st.hours) > st.firstResponseMinutes).length;
    const parts = { workload: Math.round(WEIGHTS.workload * Math.min(1, active / u.capacity)), overdue: Math.round(WEIGHTS.overdue * Math.min(1, overdue / 10)), awaiting: Math.round(WEIGHTS.awaiting * Math.min(1, awaiting / 5)) };
    return { id: u.id, name: u.name, eligible: !blockers.length, blockers, active, capacity: u.capacity, overdue, awaiting, score: parts.workload + parts.overdue + parts.awaiting, parts };
  }).sort((a, b) => Number(b.eligible) - Number(a.eligible) || a.score - b.score || a.active - b.active || a.name.localeCompare(b.name));
}
export function suggestion(s: Row, teamId: string | null) {
  const list = candidatesFor(s, teamId), best = list.find((c) => c.eligible);
  const others = list.filter((c) => c.eligible).length - 1;
  return {
    candidates: list, suggested: best ? { id: best.id, name: best.name } : null,
    reason: best ? `${best.name} covers this programme, campus and language, and has the lightest load of ${others + 1} eligible counsellor${others ? "s" : ""}: ${best.active} of ${best.capacity} active cases, ${best.overdue} overdue follow-ups, ${best.awaiting} late first replies.`
      : "Nobody in your team meets every rule. Choose someone and record why, or ask another team.",
  };
}
export function explain(ctx: Ctx, ref: string) { const s = studentInScope(ctx, ref); return { ref: s.ref, name: s.name, version: s.version, owner_id: s.owner_id, weights: WEIGHTS, ...suggestion(s, ctx.user.team_id) }; }

export function assign(ctx: Ctx, ref: string, i: { toUserId: string; version: number; reason?: string }) {
  studentInScope(ctx, ref); // outside the transaction, so a denied attempt stays in the audit trail
  return tx(() => {
    const s = studentInScope(ctx, ref);
    if (s.version !== i.version) throw conflict();
    const sg = suggestion(s, ctx.user.team_id), to = sg.candidates.find((c) => c.id === i.toUserId);
    if (!to) throw bad("Choose a counsellor from your team.");
    if (to.id === s.owner_id) throw bad(`${to.name} already owns this student.`);
    const mode = sg.suggested?.id === to.id && !s.owner_id ? "suggested" : "override";
    if (mode === "override" && !i.reason) throw bad("Record why you are not using the suggestion, or why the owner is changing.", { reason: "Required" });
    const c = to.blockers.find((b) => b.startsWith("Conflict")); if (c) throw bad(`${to.name} cannot take this student. ${c}.`);
    apply(ctx, s, to, mode, i.reason ?? sg.reason);
    return { version: s.version + 1, mode, owner: to.name };
  });
}
function apply(ctx: Ctx, s: Row, to: Candidate, mode: string, reason: string) {
  const t = now();
  run("UPDATE students SET owner_id=?, version=version+1, updated_at=? WHERE id=?", to.id, t, s.id);
  run("UPDATE followups SET owner_id=? WHERE student_id=? AND status='open'", to.id, s.id);
  run("INSERT INTO assignments(id,student_id,from_user,to_user,mode,reason,factors,by_user,at) VALUES(?,?,?,?,?,?,?,?,?)", uuid(), s.id, s.owner_id, to.id, mode, reason, JSON.stringify({ score: to.score, parts: to.parts, blockers: to.blockers, weights: WEIGHTS }), ctx.user.id, t);
  run("UPDATE reassign_requests SET status='approved', resolved_by=?, resolved_at=? WHERE student_id=? AND status='open'", ctx.user.id, t, s.id);
  audit(ctx, { action: s.owner_id ? "Lead reassigned" : "Lead assigned", targetType: "student", target: s.ref, reason: `To ${to.name} (${mode === "override" ? "manual choice" : "suggested"}). ${reason}` });
}
export function assignAll(ctx: Ctx) {
  return tx(() => {
    const sc = scope(ctx.user), done: Row[] = [], skipped: Row[] = [];
    for (const s of all(`SELECT s.* FROM students s WHERE ${sc.sql} AND s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed') AND s.erased_at IS NULL ORDER BY s.created_at`, ...sc.params)) {
      const sg = suggestion(s, ctx.user.team_id);
      if (!sg.suggested) { skipped.push({ ref: s.ref, name: s.name }); continue; }
      apply(ctx, s, sg.candidates.find((c) => c.id === sg.suggested!.id)!, "suggested", sg.reason);
      done.push({ ref: s.ref, name: s.name, owner: sg.suggested.name });
    }
    return { done, skipped };
  });
}
export function overview(ctx: Ctx) {
  const sc = scope(ctx.user);
  return {
    unassigned: all(`SELECT s.ref,s.name,s.language,s.source,s.priority,s.created_at,s.version,p.code AS programme,c.name AS campus FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN campuses c ON c.id=s.campus_id WHERE ${sc.sql} AND s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed') AND s.erased_at IS NULL ORDER BY s.created_at`, ...sc.params),
    team: candidatesFor({ id: "", programme_id: null, campus_id: null, language: "English" }, ctx.user.team_id).map(({ id, name, active, capacity, overdue, awaiting }) => ({ id, name, active, capacity, overdue, awaiting, available: get("SELECT available FROM users WHERE id=?", id)!.available, languages: all("SELECT language FROM user_languages WHERE user_id=? ORDER BY language", id).map((x) => x.language), programmes: all("SELECT p.code FROM user_programmes u JOIN programmes p ON p.id=u.programme_id WHERE u.user_id=? ORDER BY p.code", id).map((x) => x.code) })).sort((a, b) => a.name.localeCompare(b.name)),
    requests: all(`SELECT r.id,r.reason,r.at,u.name AS requested_by,s.ref,s.name FROM reassign_requests r JOIN students s ON s.id=r.student_id JOIN users u ON u.id=r.requested_by WHERE r.status='open' AND ${sc.sql} ORDER BY r.at`, ...sc.params),
    recent: all(`SELECT a.at,a.mode,a.reason,s.ref,s.name,t.name AS to_user,f.name AS from_user FROM assignments a JOIN students s ON s.id=a.student_id JOIN users t ON t.id=a.to_user LEFT JOIN users f ON f.id=a.from_user WHERE ${sc.sql} ORDER BY a.at DESC LIMIT 12`, ...sc.params),
  };
}
export function setAvailability(ctx: Ctx, id: string, available: boolean) {
  const u = get("SELECT * FROM users WHERE id=? AND team_id=? AND role='counsellor'", id, ctx.user.team_id);
  if (!u) throw bad("That counsellor is not in your team.");
  tx(() => { run("UPDATE users SET available=? WHERE id=?", Number(available), id); audit(ctx, { action: "Counsellor availability changed", targetType: "user", target: u.email, reason: available ? "Available" : "Unavailable" }); });
  return { ok: true };
}
export function requestReassign(ctx: Ctx, ref: string, reason: string) {
  const s = studentInScope(ctx, ref);
  if (get("SELECT 1 FROM reassign_requests WHERE student_id=? AND status='open'", s.id)) throw conflict("A request for this student is already open.");
  tx(() => { run("INSERT INTO reassign_requests(id,student_id,requested_by,reason,at) VALUES(?,?,?,?,?)", uuid(), s.id, ctx.user.id, reason, now()); audit(ctx, { action: "Reassignment requested", targetType: "student", target: s.ref, reason }); });
  return { ok: true };
}
export function declineReassign(ctx: Ctx, id: string, reason: string) {
  const sc = scope(ctx.user), r = get(`SELECT r.*,s.ref FROM reassign_requests r JOIN students s ON s.id=r.student_id WHERE r.id=? AND r.status='open' AND ${sc.sql}`, id, ...sc.params);
  if (!r) throw conflict("This request has already been handled.");
  tx(() => { run("UPDATE reassign_requests SET status='declined', resolved_by=?, resolved_at=? WHERE id=?", ctx.user.id, now(), id); audit(ctx, { action: "Reassignment declined", targetType: "student", target: r.ref, reason }); });
  return { ok: true };
}
