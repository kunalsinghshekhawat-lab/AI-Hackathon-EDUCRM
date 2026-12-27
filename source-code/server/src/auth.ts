// Sign-in needs three things at once: a password, a registered device key, and an office network address.
import * as crypto from "node:crypto";
import { all, audit, bad, checkPassword, config, conflict, decrypt, encrypt, forbidden, get, hashPassword, HttpError, limited, now, run, sha256, SYSTEM, token, tx, uuid, type Ctx, type Row, type User } from "./core";
import { onOfficeNetwork } from "./policy";

const inFuture = (min: number) => new Date(Date.now() + min * 60_000).toISOString();
export const publicUser = (u: Row): User => ({ id: u.id, name: u.name, email: u.email, role: u.role, team_id: u.team_id, available: u.available, capacity: u.capacity, totp_enabled: u.totp_enabled });
export function requireOffice(ip: string) {
  if (onOfficeNetwork(ip)) return;
  audit({ ...SYSTEM, ip }, { action: "Blocked by office network rule", targetType: "network", target: ip, result: "denied", reason: "Address is outside the approved office ranges" });
  throw new HttpError(403, "outside_office", "Student data can only be opened from the office network.");
}

export function createEnrolCode(ctx: Ctx, label: string): { code: string; expiresAt: string } {
  const code = Array.from(crypto.randomBytes(10), (b) => "ABCDEFGHJKMNPQRSTVWXYZ23456789"[b % 30]).join("").replace(/(.{5})/, "$1-");
  const expiresAt = inFuture(30);
  run("INSERT INTO enrol_codes(id,code_hash,label,created_by,created_at,expires_at) VALUES(?,?,?,?,?,?)", uuid(), sha256(code), label, ctx.user.id || null, now(), expiresAt);
  audit(ctx, { action: "Device registration code created", targetType: "device", target: label });
  return { code, expiresAt };
}
export function enrolDevice(ip: string, code: string, name: string, jwk: Row): { deviceId: string } {
  if (limited("enrol:" + ip, 20, 600_000)) throw new HttpError(429, "slow_down", "Too many attempts. Wait ten minutes and try again.");
  const key = { kty: "EC", crv: "P-256", x: String(jwk.x ?? ""), y: String(jwk.y ?? "") };
  if (jwk.kty !== "EC" || jwk.crv !== "P-256") throw bad("The device key is not valid.");
  try { crypto.createPublicKey({ key, format: "jwk" }); } catch { throw bad("The device key is not valid."); }
  return tx(() => {
    const c = get("UPDATE enrol_codes SET used_at=? WHERE code_hash=? AND used_at IS NULL AND expires_at > ? RETURNING *", now(), sha256(code.trim().toUpperCase()), now());
    if (!c) throw new HttpError(403, "bad_code", "That registration code is wrong, already used, or expired. Ask your IT administrator for a new one.");
    const id = uuid();
    run("INSERT INTO devices(id,name,public_jwk,status,enrolled_at,code_id) VALUES(?,?,?,'active',?,?)", id, name, JSON.stringify(key), now(), c.id);
    audit({ ...SYSTEM, ip, deviceId: id }, { action: "Device registered", targetType: "device", target: name });
    return { deviceId: id };
  });
}
export function challenge(deviceId: string): { nonce: string } {
  const d = get("SELECT * FROM devices WHERE id=? AND status='active'", deviceId);
  if (!d) throw new HttpError(403, "device_not_registered", "This device is not registered, or its registration was withdrawn.");
  run("DELETE FROM auth_challenges WHERE expires_at < ?", now());
  const nonce = token();
  run("INSERT INTO auth_challenges(nonce,device_id,expires_at) VALUES(?,?,?)", nonce, deviceId, inFuture(2));
  return { nonce };
}
function checkDevice(deviceId: string, nonce: string, signature: string): boolean {
  const c = get("DELETE FROM auth_challenges WHERE nonce=? AND device_id=? AND expires_at > ? RETURNING nonce", nonce, deviceId, now());
  const d = get("SELECT * FROM devices WHERE id=? AND status='active'", deviceId);
  if (!c || !d) return false;
  try {
    const key = crypto.createPublicKey({ key: JSON.parse(d.public_jwk), format: "jwk" });
    return crypto.verify("sha256", Buffer.from(nonce), { key, dsaEncoding: "ieee-p1363" }, Buffer.from(signature, "base64url"));
  } catch { return false; }
}

// ---------- TOTP (RFC 6238) ----------
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const b32encode = (b: Buffer) => { let bits = "", o = ""; for (const x of b) bits += x.toString(2).padStart(8, "0"); for (let i = 0; i + 5 <= bits.length; i += 5) o += B32[parseInt(bits.slice(i, i + 5), 2)]; return o; };
const b32decode = (s: string) => { let bits = ""; for (const c of s) bits += B32.indexOf(c).toString(2).padStart(5, "0"); return Buffer.from(bits.match(/.{8}/g)!.map((x) => parseInt(x, 2))); };
export function totpAt(secret: string, step: number): string {
  const c = Buffer.alloc(8); c.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac("sha1", b32decode(secret)).update(c).digest(), o = h[19]! & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
function matchTotp(secret: string, code: string, lastStep: number): number | null {
  const s = Math.floor(Date.now() / 30_000);
  for (const k of [s, s - 1, s + 1]) if (k > lastStep && totpAt(secret, k) === code) return k;
  return null;
}
export function totpStart(ctx: Ctx) {
  const secret = b32encode(crypto.randomBytes(20));
  run("UPDATE users SET totp_enc=?, totp_enabled=0, totp_last_step=0 WHERE id=?", encrypt(secret), ctx.user.id);
  return { secret, uri: `otpauth://totp/EduCRM:${encodeURIComponent(ctx.user.email)}?secret=${secret}&issuer=EduCRM` };
}
export function totpConfirm(ctx: Ctx, code: string) {
  const u = get("SELECT * FROM users WHERE id=?", ctx.user.id)!;
  const step = u.totp_enc ? matchTotp(decrypt(u.totp_enc), code, u.totp_last_step) : null;
  if (step === null) throw bad("That code does not match. Check the time on your phone and try the next code.", { code: "Code does not match" });
  run("UPDATE users SET totp_enabled=1, totp_last_step=? WHERE id=?", step, u.id);
  audit(ctx, { action: "Two-step sign-in turned on", targetType: "user", target: u.email });
  return { enabled: true };
}

const dummyHash = hashPassword(token());
export function login(ip: string, i: { email: string; password: string; deviceId: string; nonce: string; signature: string; code?: string }) {
  const base: Ctx = { ...SYSTEM, ip, deviceId: null };
  if (limited("login:" + ip, 30, 60_000)) throw new HttpError(429, "slow_down", "Too many sign-in attempts. Wait a minute and try again.");
  const deviceOk = checkDevice(i.deviceId, i.nonce, i.signature);
  const u = get("SELECT * FROM users WHERE email=?", i.email.trim().toLowerCase());
  const fail = (reason: string, err: HttpError) => { audit({ ...base, user: u ? publicUser(u) : { ...SYSTEM.user, name: "Unknown user" } }, { action: "Sign-in failed", targetType: "user", target: u?.email ?? "unknown", result: "denied", reason }); return err; };
  const wrong = () => new HttpError(401, "bad_credentials", "The email or password is not correct.");
  if (!deviceOk) throw fail("Device key check failed", new HttpError(403, "device_not_registered", "This device is not registered, or its registration was withdrawn."));
  if (u?.locked_until && u.locked_until > now()) throw fail("Account locked", new HttpError(423, "locked", "This account is locked after repeated failed sign-ins. Try again in 15 minutes or contact IT."));
  const pwOk = checkPassword(i.password, u?.password_hash ?? dummyHash);
  if (!u || !u.active || !pwOk) {
    if (u) {
      const n = u.failed_count + 1;
      run("UPDATE users SET failed_count=?, locked_until=? WHERE id=?", n >= 5 ? 0 : n, n >= 5 ? inFuture(15) : null, u.id);
      if (n >= 5) audit({ ...base, user: publicUser(u) }, { action: "Account locked", targetType: "user", target: u.email, result: "alert", reason: "Five failed sign-ins in a row" });
    }
    throw fail(u && !u.active ? "Account is deactivated" : "Wrong email or password", wrong());
  }
  if (u.totp_enabled) {
    if (!i.code) throw new HttpError(401, "code_required", "Enter the six-digit code from your authenticator app.");
    if (limited("totp:" + u.id, 6, 300_000)) throw fail("Too many codes", new HttpError(429, "slow_down", "Too many codes tried. Wait five minutes."));
    const step = matchTotp(decrypt(u.totp_enc), i.code, u.totp_last_step);
    if (step === null) throw fail("Wrong two-step code", new HttpError(401, "bad_code", "That code is not correct."));
    run("UPDATE users SET totp_last_step=? WHERE id=?", step, u.id);
  }
  const sid = token(), csrf = token(24);
  run("UPDATE users SET failed_count=0, locked_until=NULL WHERE id=?", u.id);
  run("UPDATE devices SET last_seen_at=? WHERE id=?", now(), i.deviceId);
  run("INSERT INTO sessions(id_hash,user_id,device_id,csrf,ip,created_at,last_seen_at,expires_at) VALUES(?,?,?,?,?,?,?,?)", sha256(sid), u.id, i.deviceId, csrf, ip, now(), now(), inFuture(config.sessionHours * 60));
  audit({ ...base, user: publicUser(u), deviceId: i.deviceId }, { action: "Signed in", targetType: "user", target: u.email });
  return { sid, csrf, user: publicUser(u) };
}
/** Re-checks session, user, device and network on every request, so revocation takes effect at once. */
export function authenticate(sid: string | undefined, ip: string, requestId: string): { ctx: Ctx; csrf: string } {
  const gone = new HttpError(401, "signed_out", "Your session has ended. Sign in again.");
  if (!sid) throw gone;
  const s = get(`SELECT se.*, d.status AS device_status, u.active FROM sessions se JOIN devices d ON d.id=se.device_id JOIN users u ON u.id=se.user_id WHERE se.id_hash=?`, sha256(sid));
  const idle = new Date(Date.now() - config.idleMinutes * 60_000).toISOString();
  if (!s || s.revoked_at || s.expires_at < now() || s.last_seen_at < idle || !s.active || s.device_status !== "active") throw gone;
  requireOffice(ip);
  run("UPDATE sessions SET last_seen_at=? WHERE id_hash=?", now(), s.id_hash);
  return { ctx: { user: publicUser(get("SELECT * FROM users WHERE id=?", s.user_id)!), ip, deviceId: s.device_id, requestId }, csrf: s.csrf };
}
export function logout(ctx: Ctx, sid: string) {
  run("UPDATE sessions SET revoked_at=? WHERE id_hash=?", now(), sha256(sid));
  audit(ctx, { action: "Signed out", targetType: "user", target: ctx.user.email });
}
export function changePassword(ctx: Ctx, current: string, next: string, sid: string) {
  const u = get("SELECT * FROM users WHERE id=?", ctx.user.id)!;
  if (config.demo) throw forbidden("Demo passwords are shared by everyone using this copy, so they cannot be changed.");
  if (!checkPassword(current, u.password_hash)) throw bad("Your current password is not correct.", { current: "Not correct" });
  run("UPDATE users SET password_hash=? WHERE id=?", hashPassword(next), u.id);
  run("UPDATE sessions SET revoked_at=? WHERE user_id=? AND id_hash<>? AND revoked_at IS NULL", now(), u.id, sha256(sid));
  audit(ctx, { action: "Password changed", targetType: "user", target: u.email });
  return { ok: true };
}

// ---------- administration ----------
export function listAccess() {
  return {
    users: all(`SELECT u.id,u.name,u.email,u.role,u.active,u.available,u.totp_enabled,u.locked_until,t.name AS team,
      (SELECT COUNT(*) FROM sessions s WHERE s.user_id=u.id AND s.revoked_at IS NULL AND s.expires_at > ? AND s.last_seen_at > ?) AS sessions,
      (SELECT MAX(created_at) FROM sessions s WHERE s.user_id=u.id) AS last_sign_in FROM users u LEFT JOIN teams t ON t.id=u.team_id ORDER BY u.role,u.name`, now(), new Date(Date.now() - config.idleMinutes * 60_000).toISOString()),
    devices: all("SELECT id,name,status,enrolled_at,last_seen_at FROM devices ORDER BY enrolled_at DESC LIMIT 50"),
    teams: all("SELECT id,name FROM teams ORDER BY name"),
  };
}
export function createUser(ctx: Ctx, i: { name: string; email: string; role: string; teamId: string | null }) {
  const email = i.email.toLowerCase();
  if (get("SELECT 1 FROM users WHERE email=?", email)) throw bad("An account with this email already exists.", { email: "Already in use" });
  if ((i.role === "counsellor" || i.role === "team_lead") && !get("SELECT 1 FROM teams WHERE id=?", i.teamId)) throw bad("Choose a team for this role.", { teamId: "Required for this role" });
  const password = token(12);
  run("INSERT INTO users(id,email,name,role,team_id,password_hash,created_at) VALUES(?,?,?,?,?,?,?)", uuid(), email, i.name, i.role, i.teamId, hashPassword(password), now());
  audit(ctx, { action: "User account created", targetType: "user", target: email, reason: `Role ${i.role}` });
  return { temporaryPassword: password };
}
export function updateUser(ctx: Ctx, id: string, i: { role?: string; active?: boolean; unlock?: boolean; signOut?: boolean; reason: string }) {
  const u = get("SELECT * FROM users WHERE id=?", id); if (!u) throw bad("That user no longer exists.");
  if (id === ctx.user.id && (i.role || i.active === false)) throw forbidden("You cannot change your own role or deactivate yourself. Ask another administrator.");
  tx(() => {
    if (i.role && i.role !== u.role) {
      if (get("SELECT 1 FROM students WHERE owner_id=? AND stage NOT IN ('enrolled','closed') LIMIT 1", id)) throw conflict("This person still owns active students. Reassign them first.");
      if (["counsellor", "team_lead"].includes(i.role) && !u.team_id) throw bad("This person has no team, so they cannot take that role.");
      run("UPDATE users SET role=? WHERE id=?", i.role, id);
      audit(ctx, { action: "User permissions changed", targetType: "user", target: u.email, reason: `${u.role} to ${i.role}. ${i.reason}` });
    }
    if (i.active !== undefined && Number(i.active) !== u.active) {
      run("UPDATE users SET active=? WHERE id=?", Number(i.active), id);
      audit(ctx, { action: i.active ? "User account reactivated" : "User account deactivated", targetType: "user", target: u.email, reason: i.reason });
    }
    if (i.unlock) { run("UPDATE users SET locked_until=NULL, failed_count=0 WHERE id=?", id); audit(ctx, { action: "User account unlocked", targetType: "user", target: u.email, reason: i.reason }); }
    if (i.signOut || i.active === false || (i.role && i.role !== u.role)) {
      run("UPDATE sessions SET revoked_at=? WHERE user_id=? AND revoked_at IS NULL", now(), id);
      if (i.signOut) audit(ctx, { action: "User signed out by administrator", targetType: "user", target: u.email, reason: i.reason });
    }
  });
  return { ok: true };
}
export function revokeDevice(ctx: Ctx, id: string, reason: string) {
  const d = get("UPDATE devices SET status='revoked' WHERE id=? AND status='active' RETURNING *", id);
  if (!d) throw bad("That device is already revoked.");
  run("UPDATE sessions SET revoked_at=? WHERE device_id=? AND revoked_at IS NULL", now(), id);
  audit(ctx, { action: "Device registration withdrawn", targetType: "device", target: d.name, reason });
  return { ok: true };
}
