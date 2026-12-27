// One place that answers "may this person do this?". Every route goes through it.
import { BlockList, isIP } from "node:net";
import { audit, forbidden, get, notFound, settings, type Ctx, type Role, type Row, type User } from "./core";

export const permissions = {
  "students.read": ["counsellor", "team_lead"],
  "students.write": ["counsellor", "team_lead"],
  "contact.reveal": ["counsellor", "team_lead"],
  "leads.assign": ["team_lead"],
  "duplicates.review": ["team_lead"],
  "analytics.read": ["team_lead", "manager"],
  "settings.write": ["manager"],
  "privacy.manage": ["privacy_officer"],
  "audit.read": ["it_admin", "privacy_officer"],
  "security.read": ["it_admin", "privacy_officer"],
  "security.manage": ["it_admin"],
  "gateway.simulate": ["counsellor", "team_lead", "it_admin"],
} satisfies Record<string, Role[]>;
export type Permission = keyof typeof permissions;
export const can = (u: User, p: Permission) => (permissions[p] as Role[]).includes(u.role);
export const permissionsFor = (u: User) => (Object.keys(permissions) as Permission[]).filter((p) => can(u, p));
export function require_(ctx: Ctx, p: Permission) {
  if (can(ctx.user, p)) return;
  audit(ctx, { action: "Access denied", targetType: "permission", target: p, result: "denied", reason: `Role ${ctx.user.role} does not have ${p}` });
  throw forbidden();
}

/** SQL predicate limiting student rows (alias s) to what this user may see. */
export function scope(u: User): { sql: string; params: any[] } {
  const base = "s.merged_into IS NULL";
  if (u.role === "counsellor") return { sql: `${base} AND s.owner_id = ?`, params: [u.id] };
  if (u.role === "team_lead") return { sql: `${base} AND (s.owner_id IS NULL OR s.owner_id IN (SELECT id FROM users WHERE team_id = ?))`, params: [u.team_id] };
  return { sql: "0", params: [] };
}
export function studentInScope(ctx: Ctx, ref: string): Row {
  const sc = scope(ctx.user);
  const s = get(`SELECT s.* FROM students s WHERE s.ref = ? AND ${sc.sql}`, ref, ...sc.params);
  if (s) return s;
  // Same answer whether or not the record exists, so references cannot be probed.
  audit(ctx, { action: "Access denied", targetType: "student", target: ref.slice(0, 20), result: "denied", reason: "Record outside assigned scope" });
  throw notFound();
}

export const normaliseIp = (ip: string) => (ip.startsWith("::ffff:") ? ip.slice(7) : ip);
export function parseCidrs(list: string[]): BlockList {
  const b = new BlockList();
  for (const c of list) {
    const [addr, bits] = c.split("/"), v = isIP(addr ?? "");
    const n = bits === undefined ? (v === 4 ? 32 : 128) : Number(bits);
    if (!v || !Number.isInteger(n) || n < 0 || n > (v === 4 ? 32 : 128)) throw new Error(`"${c}" is not a valid network range.`);
    b.addSubnet(addr!, n, v === 4 ? "ipv4" : "ipv6");
  }
  return b;
}
export function onOfficeNetwork(ip: string, list = settings().officeCidrs): boolean {
  const v = isIP(ip); if (!v) return false;
  return parseCidrs(list).check(ip, v === 4 ? "ipv4" : "ipv6");
}
export const networkIsOpen = (list = settings().officeCidrs) => list.some((c) => c.endsWith("/0"));
