// Admission stages as an explicit state machine, plus follow-ups and the application checklist.
import { all, audit, bad, conflict, forbidden, get, now, run, settings, tx, uuid, type Ctx, type Row } from "./core";
import { scope, studentInScope } from "./policy";
import { startOfDay, workingMinutes } from "./sla";

export const STAGES = [
  { id: "new", name: "New enquiry" }, { id: "contacted", name: "Contacted" }, { id: "counselling_scheduled", name: "Counselling scheduled" }, { id: "counselling_completed", name: "Counselling completed" },
  { id: "application_started", name: "Application started" }, { id: "application_submitted", name: "Application submitted" }, { id: "under_review", name: "Under review" }, { id: "admitted", name: "Admitted" }, { id: "enrolled", name: "Enrolled" }, { id: "closed", name: "Closed or withdrawn" }] as const;
export interface Move { to: string; needsReason?: boolean; leadOnly?: boolean; schedule?: boolean }
const close: Move = { to: "closed", needsReason: true };
export const TRANSITIONS: Record<string, Move[]> = {
  new: [{ to: "contacted" }, close],
  contacted: [{ to: "counselling_scheduled", schedule: true }, { to: "application_started" }, close],
  counselling_scheduled: [{ to: "counselling_completed" }, { to: "contacted", needsReason: true }, close],
  counselling_completed: [{ to: "application_started" }, { to: "counselling_scheduled", schedule: true, needsReason: true }, close],
  application_started: [{ to: "application_submitted" }, { to: "counselling_completed", needsReason: true }, close],
  application_submitted: [{ to: "under_review" }, { to: "application_started", needsReason: true }, close],
  under_review: [{ to: "admitted", needsReason: true, leadOnly: true }, { to: "application_started", needsReason: true }, close],
  admitted: [{ to: "enrolled" }, close],
  enrolled: [close],
  closed: [{ to: "contacted", needsReason: true, leadOnly: true }],
};
export const APPLICATION_ITEMS = [
  { id: "form", name: "Application form" }, { id: "id_proof", name: "Identity proof" }, { id: "marksheets", name: "Mark sheets" },
  { id: "test_score", name: "Entrance score or waiver" }, { id: "statement", name: "Personal statement" }, { id: "fee", name: "Application fee receipt" }];
const stageName = (id: string) => STAGES.find((s) => s.id === id)?.name ?? id;

export function moveStage(ctx: Ctx, ref: string, i: { to: string; version: number; reason?: string; scheduledAt?: string }) {
  const s = studentInScope(ctx, ref);
  if (s.version !== i.version) throw conflict();
  const move = TRANSITIONS[s.stage]?.find((t) => t.to === i.to);
  if (!move) throw bad(`A case cannot move from "${stageName(s.stage)}" to "${stageName(i.to)}".`);
  if (move.leadOnly && ctx.user.role !== "team_lead") { audit(ctx, { action: "Access denied", targetType: "student", target: s.ref, result: "denied", reason: `Only a team lead can move a case to ${stageName(i.to)}` }); throw forbidden(`Only a team lead can move a case to "${stageName(i.to)}".`); }
  if (move.needsReason && !i.reason) throw bad("Give a reason for this change.", { reason: "Required for this move" });
  if (move.schedule && (!i.scheduledAt || i.scheduledAt <= now())) throw bad("Choose a future date and time for the session.", { scheduledAt: "Choose a future time" });
  if (i.to === "application_submitted") {
    const open = new Set(all("SELECT item FROM application_items WHERE student_id=? AND done=0", s.id).map((x) => x.item)), missing = APPLICATION_ITEMS.filter((a) => open.has(a.id)).map((a) => a.name);
    if (missing.length) throw bad(`Still missing: ${missing.join(", ")}.`);
  }
  tx(() => {
    const t = now();
    run("UPDATE students SET stage=?, stage_since=?, version=version+1, updated_at=? WHERE id=?", i.to, t, t, s.id);
    run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,?,?,?,?,?)", uuid(), s.id, s.stage, i.to, i.reason ?? null, ctx.user.id, t);
    if (move.schedule) run("INSERT INTO followups(id,student_id,owner_id,type,priority,due_at,note,created_by,created_at) VALUES(?,?,?,'Counselling session','high',?,'Scheduled from the pipeline',?,?)", uuid(), s.id, s.owner_id ?? ctx.user.id, i.scheduledAt, ctx.user.id, t);
    if (i.to === "closed") run("UPDATE followups SET status='cancelled', outcome='Case closed', completed_at=? WHERE student_id=? AND status='open'", t, s.id);
    audit(ctx, { action: "Admission stage changed", targetType: "student", target: s.ref, reason: `${stageName(s.stage)} to ${stageName(i.to)}${i.reason ? ". " + i.reason : ""}` });
  });
  return { version: s.version + 1 };
}
export function board(ctx: Ctx, q: Record<string, string>) {
  const sc = scope(ctx.user), w = [sc.sql, "s.erased_at IS NULL"], p = [...sc.params];
  if (q.programme) { w.push("p.code=?"); p.push(q.programme); }
  if (q.owner) { w.push("s.owner_id=?"); p.push(q.owner); }
  const stalled = new Date(Date.now() - settings().stalledDays * 86_400_000).toISOString();
  const base = `FROM students s LEFT JOIN programmes p ON p.id=s.programme_id LEFT JOIN users u ON u.id=s.owner_id WHERE ${w.join(" AND ")}`;
  return STAGES.map((st) => ({
    ...st, total: get(`SELECT COUNT(*) n ${base} AND s.stage=?`, ...p, st.id)!.n,
    cards: all(`SELECT s.ref,s.name,s.stage,s.stage_since,s.priority,s.version,s.last_interaction_at,p.code AS programme,u.name AS owner,
      (SELECT MIN(due_at) FROM followups f WHERE f.student_id=s.id AND f.status='open') AS next_due,
      (s.stage NOT IN ('enrolled','closed') AND s.stage_since < ? AND s.last_interaction_at < ?) AS stalled ${base} AND s.stage=? ORDER BY stalled DESC, s.priority='high' DESC, s.stage_since LIMIT 25`, stalled, stalled, ...p, st.id).map((c) => ({ ...c, moves: (TRANSITIONS[st.id] ?? []).filter((t) => !t.leadOnly || ctx.user.role === "team_lead").map((t) => ({ to: t.to, needsReason: !!t.needsReason, schedule: !!t.schedule })) })),
  }));
}
export function setApplicationItem(ctx: Ctx, ref: string, item: string, done: boolean) {
  const s = studentInScope(ctx, ref);
  if (!["application_started"].includes(s.stage)) throw bad("The checklist can be changed while the application is being prepared.");
  tx(() => { run("UPDATE application_items SET done=?, updated_at=?, updated_by=? WHERE student_id=? AND item=?", Number(done), now(), ctx.user.id, s.id, item); audit(ctx, { action: "Application checklist updated", targetType: "student", target: s.ref, reason: `${APPLICATION_ITEMS.find((a) => a.id === item)!.name}: ${done ? "received" : "not received"}` }); });
  return { ok: true };
}

// ---------- follow-ups ----------
export const FOLLOWUP_TYPES = ["Call back", "Send information", "Counselling session", "Document reminder", "Fee reminder", "Application review"] as const;
export const OUTCOMES = ["Reached the student", "No answer", "Asked to call later", "Information sent", "Session held", "No longer interested"] as const;
/** due = later today; overdue = past due but within one working day; missed = later than that. */
export function bucketOf(f: Row, t = Date.now(), hours = settings().hours): string {
  if (f.status !== "open") return f.status;
  const due = Date.parse(f.due_at), full = workingMinutes(startOfDay(due), startOfDay(due) + 86_400_000, { ...hours, days: [0, 1, 2, 3, 4, 5, 6], holidays: [] });
  if (due < t) return workingMinutes(due, t, hours) > full ? "missed" : "overdue";
  return due < startOfDay(t) + 86_400_000 ? "today" : "upcoming";
}
export function listFollowups(ctx: Ctx, q: Record<string, string>) {
  const sc = scope(ctx.user);
  const rows = all(`SELECT f.id,f.type,f.priority,f.due_at,f.note,f.status,f.outcome,f.completed_at,f.owner_id,u.name AS owner,s.ref,s.name,s.stage FROM followups f JOIN students s ON s.id=f.student_id LEFT JOIN users u ON u.id=f.owner_id
    WHERE ${sc.sql} AND f.status<>'cancelled' ${q.owner ? "AND f.owner_id=?" : ""} ORDER BY f.due_at`, ...sc.params, ...(q.owner ? [q.owner] : []));
  const t = Date.now(), h = settings().hours, counts: Record<string, number> = { today: 0, overdue: 0, missed: 0, upcoming: 0, completed: 0 };
  const tagged = rows.map((r) => { const b = bucketOf(r, t, h); counts[b] = (counts[b] ?? 0) + 1; return { ...r, bucket: b } as Row; });
  const items = tagged.filter((r) => r.bucket === (q.bucket || "today"));
  if (q.bucket === "completed") items.reverse();
  const size = 25, page = Math.max(1, Number(q.page) || 1);
  return { counts, items: items.slice((page - 1) * size, page * size), total: items.length, page, pages: Math.max(1, Math.ceil(items.length / size)) };
}
export function createFollowup(ctx: Ctx, i: { ref: string; type: string; priority: string; dueAt: string; note?: string }) {
  const s = studentInScope(ctx, i.ref);
  if (["enrolled", "closed"].includes(s.stage)) throw bad("This case is finished. Reopen it before planning a follow-up.");
  if (i.dueAt <= now()) throw bad("Choose a time in the future.", { dueAt: "Must be in the future" });
  tx(() => { run("INSERT INTO followups(id,student_id,owner_id,type,priority,due_at,note,created_by,created_at) VALUES(?,?,?,?,?,?,?,?,?)", uuid(), s.id, s.owner_id ?? ctx.user.id, i.type, i.priority, i.dueAt, i.note ?? null, ctx.user.id, now()); audit(ctx, { action: "Follow-up scheduled", targetType: "student", target: s.ref, reason: i.type }); });
  return { ok: true };
}
export function changeFollowup(ctx: Ctx, id: string, i: { action: "complete" | "reschedule"; outcome?: string; dueAt?: string; note?: string }) {
  const sc = scope(ctx.user);
  const f = get(`SELECT f.*, s.ref FROM followups f JOIN students s ON s.id=f.student_id WHERE f.id=? AND ${sc.sql}`, id, ...sc.params);
  if (!f) throw bad("That follow-up is not in your scope.");
  if (f.status !== "open") throw conflict("This follow-up is already closed.");
  tx(() => {
    if (i.action === "complete") {
      if (!i.outcome) throw bad("Choose an outcome.", { outcome: "Required" });
      run("UPDATE followups SET status='completed', outcome=?, note=COALESCE(?,note), completed_at=? WHERE id=?", i.outcome, i.note ?? null, now(), id);
      audit(ctx, { action: "Follow-up completed", targetType: "student", target: f.ref, reason: `${f.type}: ${i.outcome}` });
    } else {
      if (!i.dueAt || i.dueAt <= now()) throw bad("Choose a time in the future.", { dueAt: "Must be in the future" });
      run("UPDATE followups SET due_at=? WHERE id=?", i.dueAt, id);
      audit(ctx, { action: "Follow-up rescheduled", targetType: "student", target: f.ref, reason: f.type });
    }
  });
  return { ok: true };
}
