// Aggregates only. Managers never receive a student name or reference from this module.
import { all, get, now, settings, type Ctx, type Row } from "./core";
import { can, scope } from "./policy";
import { workingMinutes, istDate } from "./sla";
import { STAGES, bucketOf, listFollowups } from "./pipeline";
import { nextAction } from "./students";
import { health } from "./gateway";

const RANK: Record<string, number> = { new: 0, contacted: 1, counselling_scheduled: 2, counselling_completed: 3, application_started: 4, application_submitted: 5, under_review: 6, admitted: 7, enrolled: 8 };
export const MIN_CELL = 10;
const rate = (n: number, d: number) => ({ n, d, pct: d >= MIN_CELL ? Math.round((n / d) * 1000) / 10 : null });
const quantile = (a: number[], q: number) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * q, l = Math.floor(i); return Math.round(s[l]! + (s[Math.min(l + 1, s.length - 1)]! - s[l]!) * (i - l)); };
const wide = (ctx: Ctx) => (ctx.user.role === "manager" ? { sql: "s.merged_into IS NULL", params: [] } : scope(ctx.user));

function load(ctx: Ctx, since: string, until = "9999") {
  const sc = wide(ctx);
  const rows = all(`SELECT s.id,s.created_at,s.first_response_at,s.stage,s.source,s.owner_id,p.code AS programme FROM students s LEFT JOIN programmes p ON p.id=s.programme_id WHERE ${sc.sql} AND s.created_at >= ? AND s.created_at < ?`, ...sc.params, since, until);
  const reached = new Map<string, number>();
  for (const h of all("SELECT student_id,to_stage FROM stage_history WHERE at >= ?", since)) if (h.to_stage in RANK) reached.set(h.student_id, Math.max(reached.get(h.student_id) ?? 0, RANK[h.to_stage]!));
  return rows.map((r) => ({ ...r, reached: reached.get(r.id) ?? 0 }) as Row);
}
function response(rows: Row[]) {
  const st = settings(), t = Date.now();
  const done = rows.filter((r) => r.first_response_at).map((r) => workingMinutes(Date.parse(r.created_at), Date.parse(r.first_response_at), st.hours));
  // Still-waiting enquiries count as a miss once the target has passed, and are left out until then.
  const late = rows.filter((r) => !r.first_response_at && r.stage !== "closed" && workingMinutes(Date.parse(r.created_at), t, st.hours) > st.firstResponseMinutes).length;
  return { median: quantile(done, 0.5), p90: quantile(done, 0.9), sla: rate(done.filter((m) => m <= st.firstResponseMinutes).length, done.length + late), waitingLate: late };
}
export function analytics(ctx: Ctx, days: number) {
  const D = 86_400_000, since = new Date(Date.now() - days * D).toISOString(), prev = new Date(Date.now() - 2 * days * D).toISOString();
  const c = load(ctx, since), b = load(ctx, prev, since), at = (rows: Row[], n: number) => rows.filter((r) => r.reached >= n).length;
  const group = (key: string) => Object.values(c.reduce<Record<string, any>>((a, r) => { const k = r[key] ?? "Not stated"; (a[k] ??= { key: k, rows: [] }).rows.push(r); return a; }, {}))
    .map((g: any) => ({ key: g.key, enquiries: g.rows.length, counselled: at(g.rows, 3), admitted: at(g.rows, 7), rate: rate(at(g.rows, 7), g.rows.length) })).sort((x, y) => y.enquiries - x.enquiries);
  const step = days <= 30 ? 3 : 7, trend: { from: string; enquiries: number; admitted: number }[] = [];
  for (let i = Math.ceil(days / step) - 1; i >= 0; i--) { const lo = new Date(Date.now() - (i + 1) * step * D).toISOString(), hi = new Date(Date.now() - i * step * D).toISOString(), x = c.filter((r) => r.created_at >= lo && r.created_at < hi); trend.push({ from: istDate(Date.parse(lo) + D), enquiries: x.length, admitted: at(x, 7) }); }
  const ids = new Set(c.map((r) => r.id)), inter = all("SELECT student_id,channel,direction FROM interactions WHERE occurred_at >= ?", since).filter((i) => ids.has(i.student_id));
  const asg = all("SELECT student_id,from_user FROM assignments WHERE at >= ?", since).filter((a) => ids.has(a.student_id));
  const reassigned = new Set(asg.filter((a) => a.from_user).map((a) => a.student_id)).size, assigned = new Set(asg.map((a) => a.student_id)).size;
  const dup = all("SELECT d.student_id FROM duplicates d WHERE d.status='merged' AND d.created_at >= ?", since), sc = wide(ctx);
  const captured = ctx.user.role === "manager" ? get("SELECT COUNT(*) n FROM students WHERE created_at >= ?", since)!.n : c.length;
  return {
    days, team: ctx.user.role === "team_lead", target: settings().firstResponseMinutes,
    enquiries: { now: c.length, before: b.length },
    funnel: [["Enquiries", 0], ["Contacted", 1], ["Counselled", 3], ["Application started", 4], ["Application submitted", 5], ["Admitted", 7], ["Enrolled", 8]].map(([name, n]) => ({ name, n: at(c, n as number) })),
    leadToCounselling: rate(at(c, 3), c.length), leadToCounsellingBefore: rate(at(b, 3), b.length), counsellingToAdmission: rate(at(c, 7), at(c, 3)), counsellingToAdmissionBefore: rate(at(b, 7), at(b, 3)),
    response: response(c), responseBefore: response(b), programmes: group("programme"), sources: group("source"), trend,
    channels: ["whatsapp", "phone", "email", "website", "chat", "sms", "video", "walk_in"].map((ch) => ({ key: ch, inbound: inter.filter((i) => i.channel === ch && i.direction === "inbound").length, outbound: inter.filter((i) => i.channel === ch && i.direction === "outbound").length })),
    reassignment: rate(reassigned, assigned), duplicates: rate(dup.length, captured),
    workload: workload(ctx), backlog: { unassigned: get(`SELECT COUNT(*) n FROM students s WHERE ${sc.sql} AND s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed')`, ...sc.params)!.n },
  };
}
export function workload(ctx: Ctx) {
  const team = ctx.user.role === "team_lead";
  return all(`SELECT u.id,u.name,u.capacity,u.available,t.name AS team,(SELECT COUNT(*) FROM students s WHERE s.owner_id=u.id AND s.stage NOT IN ('enrolled','closed')) AS active,
    (SELECT COUNT(*) FROM followups f WHERE f.owner_id=u.id AND f.status='open' AND f.due_at < ?) AS overdue,
    (SELECT COUNT(*) FROM interactions i WHERE i.author_id=u.id AND i.occurred_at >= ?) AS contacts7
    FROM users u LEFT JOIN teams t ON t.id=u.team_id WHERE u.role='counsellor' AND u.active=1 ${team ? "AND u.team_id=?" : ""} ORDER BY 1.0*active/u.capacity DESC`, now(), new Date(Date.now() - 7 * 86_400_000).toISOString(), ...(team ? [ctx.user.team_id] : []));
}

export function dashboard(ctx: Ctx) {
  const role = ctx.user.role, st = settings();
  if (role === "manager") return { role, ...analytics(ctx, 90), stages: STAGES.map((x) => ({ ...x, n: get("SELECT COUNT(*) n FROM students WHERE stage=? AND merged_into IS NULL", x.id)!.n })) };
  if (role === "it_admin" || role === "privacy_officer") {
    const wk = new Date(Date.now() - 7 * 86_400_000).toISOString();
    return {
      role, denied: get("SELECT COUNT(*) n FROM audit_events WHERE result='denied' AND at>=?", wk)!.n, alerts: all("SELECT at,actor,action,target,reason FROM audit_events WHERE result='alert' ORDER BY seq DESC LIMIT 6"),
      recentDenied: all("SELECT at,actor,action,target,reason FROM audit_events WHERE result='denied' ORDER BY seq DESC LIMIT 6"), reveals: get("SELECT COUNT(*) n FROM audit_events WHERE action='Contact details revealed' AND at>=?", wk)!.n,
      devices: get("SELECT COUNT(*) n FROM devices WHERE status='active'")!.n, sessions: get("SELECT COUNT(*) n FROM sessions WHERE revoked_at IS NULL AND expires_at>? AND last_seen_at>?", now(), new Date(Date.now() - 1_800_000).toISOString())!.n,
      requests: all("SELECT status,COUNT(*) n FROM privacy_requests GROUP BY status"), requestsLate: get("SELECT COUNT(*) n FROM privacy_requests WHERE status IN ('received','in_review') AND due_at < ?", now())!.n, gateway: health(),
    };
  }
  const sc = scope(ctx.user), count = (w: string, ...p: any[]) => get(`SELECT COUNT(*) n FROM students s WHERE ${sc.sql} AND ${w}`, ...sc.params, ...p)!.n;
  const waiting = all(`SELECT s.ref,s.name,s.created_at,s.owner_id,u.name AS owner FROM students s LEFT JOIN users u ON u.id=s.owner_id WHERE ${sc.sql} AND s.first_response_at IS NULL AND s.stage='new' ORDER BY s.created_at`, ...sc.params)
    .map((s) => ({ ref: s.ref, name: s.name, owner: s.owner, minutesLeft: st.firstResponseMinutes - workingMinutes(Date.parse(s.created_at), Date.now(), st.hours) }));
  const fu = listFollowups(ctx, { bucket: "today" }), stalledAt = new Date(Date.now() - st.stalledDays * 86_400_000).toISOString();
  const urgent = all(`SELECT f.id,f.type,f.due_at,f.priority,f.status,s.ref,s.name,u.name AS owner FROM followups f JOIN students s ON s.id=f.student_id LEFT JOIN users u ON u.id=f.owner_id WHERE ${sc.sql} AND f.status='open' AND f.due_at < ? ORDER BY f.priority='high' DESC, f.due_at LIMIT 8`, ...sc.params, new Date(Date.now() + 86_400_000).toISOString()).map((f) => ({ ...f, bucket: bucketOf(f) }));
  const active = ["contacted", "counselling_scheduled", "counselling_completed"], apps = ["application_started", "application_submitted", "under_review"];
  const inList = (a: string[]) => `s.stage IN (${a.map((x) => `'${x}'`).join(",")})`;
  return {
    role, target: st.firstResponseMinutes, stalledDays: st.stalledDays, waiting: waiting.slice(0, 6), followups: fu.counts, urgent,
    counts: { total: count("1"), new: count("s.stage='new'"), awaiting: waiting.length, late: waiting.filter((w) => w.minutesLeft < 0).length, counselling: count(inList(active)), applications: count(inList(apps)), admitted: count("s.stage IN ('admitted','enrolled')"), unassigned: count("s.owner_id IS NULL AND s.stage NOT IN ('enrolled','closed')"), stalled: count("s.stage NOT IN ('enrolled','closed') AND s.stage_since < ? AND s.last_interaction_at < ?", stalledAt, stalledAt) },
    unread: all(`SELECT s.ref,s.name,i.channel,i.body,MAX(i.occurred_at) AS at,COUNT(*) AS n FROM interactions i JOIN students s ON s.id=i.student_id WHERE ${sc.sql} AND i.read_at IS NULL GROUP BY s.id ORDER BY at DESC LIMIT 6`, ...sc.params).map((r) => ({ ...r, body: r.body.slice(0, 110) })),
    stages: STAGES.map((x) => ({ ...x, n: count("s.stage=?", x.id) })), response: response(load(ctx, new Date(Date.now() - 30 * 86_400_000).toISOString())),
    applications: all(`SELECT s.ref,s.name,s.stage,(SELECT COUNT(*) FROM application_items a WHERE a.student_id=s.id AND a.done=1) AS done FROM students s WHERE ${sc.sql} AND s.stage='application_started' ORDER BY s.stage_since LIMIT 5`, ...sc.params),
    ...(role === "team_lead" ? { workload: workload(ctx), requests: get(`SELECT COUNT(*) n FROM reassign_requests r JOIN students s ON s.id=r.student_id WHERE r.status='open' AND ${sc.sql}`, ...sc.params)!.n } : {}),
  };
}
export { can, nextAction };
