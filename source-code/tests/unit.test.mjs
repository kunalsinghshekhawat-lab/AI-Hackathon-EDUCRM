// Pure rules and storage guarantees, exercised without HTTP.
import test from "node:test"; import assert from "node:assert/strict"; import * as fs from "node:fs"; import * as os from "node:os"; import * as path from "node:path"; import { build } from "esbuild"; import { pathToFileURL } from "node:url";
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "educrm-unit-"));
process.env.DATA_DIR = path.join(dir, "data"); process.env.DEMO_MODE = "true";
await build({ entryPoints: ["server/src/testing.ts"], outfile: path.join(dir, "t.mjs"), bundle: true, platform: "node", format: "esm", loader: { ".sql": "text" }, logLevel: "error" });
const t = await import(pathToFileURL(path.join(dir, "t.mjs")).href);
test.after(() => { t.db.close(); fs.rmSync(dir, { recursive: true, force: true }); });
const H = { days: [1, 2, 3, 4, 5, 6], start: "09:30", end: "18:30", holidays: ["2027-01-26"] }, ist = (s) => Date.parse(s + ":00+05:30");

test("working minutes count only operating hours", () => {
  assert.equal(t.workingMinutes(ist("2026-12-28T10:00"), ist("2026-12-28T10:45"), H), 45);
  assert.equal(t.workingMinutes(ist("2026-12-28T18:00"), ist("2026-12-29T10:00"), H), 60, "overnight gap is skipped");
  assert.equal(t.workingMinutes(ist("2026-12-26T18:00"), ist("2026-12-28T09:45"), H), 45, "Sunday is skipped");
  assert.equal(t.workingMinutes(ist("2027-01-26T10:00"), ist("2027-01-26T17:00"), H), 0, "holiday is skipped");
  assert.equal(t.workingMinutes(ist("2026-12-28T12:00"), ist("2026-12-28T11:00"), H), 0, "reversed times give zero");
});
test("adding working minutes is the inverse of counting them", () => { for (const m of [1, 60, 539, 540, 541, 2000]) { const a = ist("2026-12-26T17:10"); assert.equal(t.workingMinutes(a, t.addWorkingMinutes(a, m, H), H), m); } });
test("one-time codes match RFC 6238 test vectors", () => { const s = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; assert.equal(t.totpAt(s, Math.floor(59 / 30)), "287082"); assert.equal(t.totpAt(s, Math.floor(1111111109 / 30)), "081804"); });
test("office network rule handles IPv4, IPv6 and bad input", () => {
  assert.ok(t.onOfficeNetwork("10.20.3.4", ["10.20.0.0/16"])); assert.ok(!t.onOfficeNetwork("10.21.3.4", ["10.20.0.0/16"])); assert.ok(t.onOfficeNetwork("::1", ["::1/128"])); assert.ok(!t.onOfficeNetwork("not-an-ip", ["0.0.0.0/0"]));
  assert.throws(() => t.parseCidrs(["10.0.0.0/99"])); assert.throws(() => t.parseCidrs(["office"])); assert.equal(t.normaliseIp("::ffff:10.0.0.1"), "10.0.0.1");
});
test("name matching ignores order and case but separates different people", () => { assert.ok(t.similarity("Aarav Sharma", "sharma AARAV") > 0.99); assert.ok(t.similarity("Aarav Sharma", "Arav Sharma") > 0.8); assert.ok(t.similarity("Aarav Sharma", "Meera Iyer") < 0.4); });
test("phone numbers are normalised and masked", () => { for (const v of ["+91 00000 12345", "0 00000 12345", "00000-12345"]) assert.equal(t.normalisePhone(v), "0000012345"); assert.ok(!t.maskPhone("0000012345").includes("123")); assert.equal(t.maskEmail("asha@example.test"), "a•••••@example.test"); });
test("encryption is authenticated and never repeats", () => { const a = t.encrypt("0000012345"), b = t.encrypt("0000012345"); assert.notEqual(a, b); assert.equal(t.decrypt(a), "0000012345"); const x = Buffer.from(a, "base64"); x[x.length - 1] ^= 1; assert.throws(() => t.decrypt(x.toString("base64"))); assert.equal(t.blindIndex("phone", "1"), t.blindIndex("phone", "1")); assert.notEqual(t.blindIndex("phone", "1"), t.blindIndex("email", "1")); });
test("passwords are salted and verified", () => { const h = t.hashPassword("correct horse"); assert.notEqual(h, t.hashPassword("correct horse")); assert.ok(t.checkPassword("correct horse", h)); assert.ok(!t.checkPassword("wrong", h)); });
test("every stage move leads to a real stage, and admission needs a team lead", () => { const ids = new Set(t.STAGES.map((s) => s.id)); for (const [from, moves] of Object.entries(t.TRANSITIONS)) { assert.ok(ids.has(from)); for (const m of moves) assert.ok(ids.has(m.to)); } assert.equal(t.TRANSITIONS.under_review.find((m) => m.to === "admitted").leadOnly, true); assert.ok(!t.TRANSITIONS.new.some((m) => m.to === "admitted")); });
test("follow-ups fall into the right bucket", () => { const now = ist("2026-12-28T12:00"), f = (d, status = "open") => ({ status, due_at: new Date(ist(d)).toISOString() }), b = (x) => t.bucketOf(x, now, H); assert.equal(b(f("2026-12-28T15:00")), "today"); assert.equal(b(f("2026-12-28T11:00")), "overdue"); assert.equal(b(f("2026-12-24T11:00")), "missed"); assert.equal(b(f("2026-12-30T11:00")), "upcoming"); assert.equal(b(f("2026-12-24T11:00", "completed")), "completed"); });
test("managers and IT have no permission that opens student records", () => { for (const p of ["students.read", "students.write", "contact.reveal"]) for (const r of ["manager", "it_admin", "privacy_officer"]) assert.ok(!t.permissions[p].includes(r)); });
test("allocation weights add up to 100", () => assert.equal(Object.values(t.WEIGHTS).reduce((a, b) => a + b), 100));
test("audit entries cannot be changed or deleted, and tampering is detected", () => {
  for (let i = 0; i < 5; i++) t.audit(t.SYSTEM, { action: "Test", targetType: "test", target: String(i) });
  assert.equal(t.verifyAudit().ok, true);
  assert.throws(() => t.db.exec("UPDATE audit_events SET actor='x' WHERE seq=2"), /append-only/); assert.throws(() => t.db.exec("DELETE FROM audit_events WHERE seq=2"), /append-only/);
  // Someone with full file access removes the trigger and edits a row.
  t.db.exec("DROP TRIGGER audit_no_update; UPDATE audit_events SET target='forged' WHERE seq=3"); const v = t.verifyAudit(); assert.equal(v.ok, false); assert.equal(v.brokenAt, 3);
  t.db.exec("UPDATE audit_events SET target='2' WHERE seq=3; DROP TRIGGER audit_no_delete; DELETE FROM audit_events WHERE seq=5"); assert.equal(t.verifyAudit().ok, false, "removing the newest entry is detected");
});
test("failed sends retry with a delay, then stop and are marked", () => {
  t.seedDemo(); const s = t.get("SELECT id FROM students LIMIT 1");
  t.run("INSERT INTO interactions(id,student_id,channel,direction,kind,body,occurred_at,delivery) VALUES('i-x',?,'sms','outbound','Message sent','x','2026-01-01T00:00:00Z','queued')", s.id); t.run("INSERT INTO outbox(id,interaction_id,channel,status,next_at) VALUES('o-x','i-x','sms','queued','2026-01-01T00:00:00Z')");
  const boom = () => { throw new Error("provider down"); };
  t.flushOutbox(boom); let o = t.get("SELECT * FROM outbox WHERE id='o-x'"); assert.equal(o.status, "queued"); assert.equal(o.attempts, 1); assert.ok(o.next_at > new Date().toISOString());
  for (let i = 0; i < 4; i++) { t.run("UPDATE outbox SET next_at='2026-01-01T00:00:00Z' WHERE id='o-x'"); t.flushOutbox(boom); }
  o = t.get("SELECT * FROM outbox WHERE id='o-x'"); assert.equal(o.status, "failed"); assert.equal(t.get("SELECT delivery FROM interactions WHERE id='i-x'").delivery, "failed");
});
test("a channel event that cannot be processed retries, then moves to the failed queue", () => {
  t.run("INSERT INTO gateway_events(id,provider,channel,event_id,received_at,status,event_enc) VALUES('g-x','sms','sms','bad','2026-01-01T00:00:00Z','accepted',?)", t.encrypt("not json"));
  assert.equal(t.processEvent("g-x").status, "retry"); for (let i = 0; i < 4; i++) t.processEvent("g-x"); assert.equal(t.get("SELECT status FROM gateway_events WHERE id='g-x'").status, "dead_letter");
});
test("demo data uses undiallable numbers and reserved email domains only", () => { for (const d of t.db.prepare("SELECT phone_enc,email_enc FROM student_identity").all()) { assert.match(t.decrypt(d.phone_enc), /^00000\d{5}$/); assert.match(t.decrypt(d.email_enc), /@example\.test$/); } });
