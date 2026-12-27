// Synthetic data. Names are invented, email uses the reserved .test domain, and phone numbers
// start with 00000, which cannot be dialled in India.
import * as fs from "node:fs";
import * as path from "node:path";
import { audit, config, demo, get, hashPassword, run, SYSTEM, token, tx, uuid, db, type Ctx, type Row } from "./core";
import { addInteraction, createLead, savePreference, type Channel } from "./students";
import { APPLICATION_ITEMS } from "./pipeline";
import { createRequest } from "./privacy";
import { addWorkingMinutes } from "./sla";
import { defaults } from "./core";

let seed = 20261227;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = <T>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]!;
const weighted = <T>(a: [T, number][]) => { let r = rnd() * a.reduce((s, x) => s + x[1], 0); for (const [v, w] of a) if ((r -= w) < 0) return v; return a[0]![0]; };
export const DEMO_USERS: [string, string, string, string, string | null][] = [
  ["u-ananya", "Ananya Kapoor", "counsellor", "Works her own students", "t-north"], ["u-dev", "Dev Patel", "counsellor", "", "t-north"], ["u-farhan", "Farhan Ali", "counsellor", "", "t-north"], ["u-ritu", "Ritu Bansal", "counsellor", "", "t-north"],
  ["u-joseph", "Joseph Thomas", "counsellor", "", "t-south"], ["u-meera", "Meera Krishnan", "counsellor", "", "t-south"],
  ["u-rohan", "Rohan Mehta", "team_lead", "Allocates leads and clears exceptions", "t-north"], ["u-kavya", "Kavya Reddy", "team_lead", "", "t-south"],
  ["u-priya", "Priya Menon", "manager", "Sees totals, never individual students", null], ["u-arvind", "Arvind Rao", "it_admin", "Runs access, devices and the audit trail", null], ["u-leela", "Leela Fernandes", "privacy_officer", "Handles student data requests", null]];
const FIRST = "Aarav Diya Kabir Meera Ishaan Sara Arjun Tara Vihaan Anika Reyansh Myra Aditya Kiara Rohan Navya Karthik Pooja Nikhil Shreya Imran Zoya Rahul Sneha Varun Aisha Manav Ira Siddharth Nandini Yash Ritika Harsh Fatima Gaurav Lakshmi Pranav Tanvi Omkar Divya".split(" ");
const LAST = "Sharma Iyer Verma Khan Rao Nair Das Joshi Gupta Menon Singh Pillai Kulkarni Banerjee Reddy Shetty Mishra Chawla Desai Bose Saxena Hegde Thakur Fernandes Malik Patil Sinha Ghosh Bhat Agarwal".split(" ");
const ASK = ["Could you share the eligibility criteria and fee structure?", "What is the last date to apply for the next intake?", "Is there a scholarship for students with work experience?", "I would like to know about placements and hostel facilities.", "Can I apply while my final results are pending?", "Do you accept a CAT score for this programme?", "I want to speak to someone about choosing the right specialisation.", "Is there an education loan desk on campus?"];
const REPLY = ["Shared the programme brochure and fee sheet.", "Explained the eligibility criteria and the next deadline.", "Sent the scholarship checklist and offered a counselling slot.", "Confirmed that provisional results are accepted at the application stage.", "Answered questions about hostel and placements, and agreed a time to talk again."];
const BACK = ["Thank you, this helps. I will discuss it with my parents.", "Can we talk on Saturday morning?", "I have uploaded two documents, please check.", "What documents are still pending from my side?", "I paid the fee, the receipt is attached.", "Is the interview online or on campus?"];

export function seedReference() {
  for (const [id, n] of [["t-north", "North team"], ["t-south", "South team"]]) run("INSERT INTO teams VALUES(?,?)", id, n);
  for (const n of ["Bengaluru", "Mumbai", "Delhi"]) run("INSERT INTO campuses VALUES(?,?)", "c-" + n.toLowerCase(), n);
  for (const [c, n] of [["MBA", "Master of Business Administration"], ["BBA", "Bachelor of Business Administration"], ["MCA", "Master of Computer Applications"], ["EMBA", "Executive MBA"]]) run("INSERT INTO programmes VALUES(?,?,?)", "p-" + c!.toLowerCase(), c, n);
}
export function demoPassword(): string {
  if (process.env.DEMO_PASSWORD) return process.env.DEMO_PASSWORD;
  const f = path.join(config.dataDir, "demo-password");
  if (!fs.existsSync(f)) fs.writeFileSync(f, token(9), { mode: 0o600 });
  return fs.readFileSync(f, "utf8").trim();
}
export function seedAdmin() {
  // Production bootstrap: one administrator, whose password comes from the environment.
  const email = process.env.ADMIN_EMAIL, pw = process.env.ADMIN_PASSWORD;
  if (!email || !pw || pw.length < 12) throw new Error("First start needs ADMIN_EMAIL and ADMIN_PASSWORD (12 characters or more).");
  tx(() => { seedReference(); run("INSERT INTO users(id,email,name,role,password_hash,created_at) VALUES(?,?,'Administrator','it_admin',?,?)", uuid(), email.toLowerCase(), hashPassword(pw), new Date().toISOString()); });
}
export function seedDemo() {
  if (!demo) throw new Error("Demo data is only loaded in demo mode.");
  tx(() => {
    const NOW = Date.now(), D = 86_400_000, H = 3_600_000, iso = (t: number) => new Date(Math.min(t, NOW - 60_000)).toISOString(), h = defaults.hours;
    seedReference();
    const pw = hashPassword(demoPassword());
    for (const [id, name, role, , team] of DEMO_USERS) run("INSERT INTO users(id,email,name,role,team_id,capacity,password_hash,created_at) VALUES(?,?,?,?,?,?,?,?)", id, name.toLowerCase().replace(" ", ".") + "@northfield.test", name, role, team, id === "u-ritu" ? 25 : 40, pw, iso(NOW - 200 * D));
    const cover: Record<string, [string[], string[], string[]]> = {
      "u-ananya": [["mba", "emba", "bba"], ["bengaluru", "mumbai"], ["English", "Hindi", "Kannada"]], "u-dev": [["mba", "mca", "bba"], ["bengaluru", "mumbai", "delhi"], ["English", "Hindi"]], "u-farhan": [["mca", "bba", "mba"], ["delhi", "mumbai"], ["English", "Hindi", "Bengali"]], "u-ritu": [["mba", "bba", "emba"], ["delhi", "bengaluru"], ["English", "Hindi"]],
      "u-joseph": [["mba", "mca", "emba"], ["bengaluru", "mumbai"], ["English", "Tamil", "Kannada"]], "u-meera": [["mba", "bba", "mca", "emba"], ["bengaluru", "mumbai", "delhi"], ["English", "Tamil", "Hindi", "Marathi"]] };
    for (const [u, [p, c, l]] of Object.entries(cover)) { for (const x of p) run("INSERT INTO user_programmes VALUES(?,?)", u, "p-" + x); for (const x of c) run("INSERT INTO user_campuses VALUES(?,?)", u, "c-" + x); for (const x of l) run("INSERT INTO user_languages VALUES(?,?)", u, x); }
    const who = (id: string): Ctx => ({ ...SYSTEM, user: { ...SYSTEM.user, ...(get("SELECT id,name,role,team_id,email FROM users WHERE id=?", id) as Row) } as any });
    const counsellors = Object.keys(cover), used = new Set<string>();
    const load = (c: string) => get("SELECT COUNT(*) n FROM students WHERE owner_id=? AND stage NOT IN ('enrolled','closed')", c)!.n / (c === "u-ritu" ? 25 : 40);
    const nextOwner = (e: string[]) => (rnd() < 0.3 ? pick(e) : [...e].sort((a, b) => load(a) - load(b))[0]!);
    const N = 236;
    for (let i = 0; i < N; i++) {
      let name = ""; do name = pick(FIRST) + " " + pick(LAST); while (used.has(name)); used.add(name);
      // Most of the history is older; the final twelve arrived within the last day.
      const age = i >= N - 12 ? rnd() * 0.9 : 1 + (1 - i / N) * 176 + rnd() * 5, day = NOW - age * D, created = i >= N - 12 ? day : Math.floor(day / D) * D + (4 + rnd() * 9) * H;
      const prog = weighted([["mba", 42], ["bba", 24], ["mca", 22], ["emba", 12]]), campus = weighted([["bengaluru", 45], ["mumbai", 30], ["delhi", 25]]);
      const source = weighted<string>([["website", 28], ["whatsapp", 24], ["phone", 14], ["email", 10], ["walk_in", 9], ["chat", 6], ["sms", 3], ["video", 2], ["referral", 6]]), language = weighted([["English", 62], ["Hindi", 28], ["Tamil", 4], ["Kannada", 6]]);
      const s = createLead(SYSTEM, { name, phone: "00000" + String(10000 + i * 367).slice(-5), email: name.toLowerCase().replace(" ", ".") + (i % 7 ? "" : i) + "@example.test", programmeId: "p-" + prog, campusId: "c-" + campus, source, language, message: pick(ASK), marketingOk: rnd() < 0.55, at: iso(created), simulated: !["website", "chat", "walk_in", "referral"].includes(source), noticeVia: ["website", "chat"].includes(source) ? "Website enquiry form" : undefined });
      const exact = counsellors.filter((c) => cover[c]![0].includes(prog) && cover[c]![1].includes(campus) && cover[c]![2].includes(language));
      const eligible = exact.length ? exact : counsellors.filter((c) => cover[c]![2].includes(language));
      if (i >= N - 7) continue; // leaves a live allocation queue
      const lead = (o: string) => (cover[o] && ["u-joseph", "u-meera"].includes(o) ? "u-kavya" : "u-rohan"), owner = nextOwner(eligible), t0 = Date.parse(s.created_at);
      run("UPDATE students SET owner_id=? WHERE id=?", owner, s.id);
      run("INSERT INTO assignments(id,student_id,to_user,mode,reason,by_user,at) VALUES(?,?,?,'suggested','Lightest load among eligible counsellors.',?,?)", uuid(), s.id, owner, lead(owner), iso(t0 + 6 * 60_000));
      if (i >= N - 12) continue; // assigned, still waiting for a first reply
      const replyCh = (["website", "referral", "walk_in"].includes(source) ? pick(["phone", "email", "whatsapp"] as const) : source) as Channel;
      let t = addWorkingMinutes(t0, weighted([[8 + rnd() * 25, 48], [30 + rnd() * 28, 30], [65 + rnd() * 200, 22]]), h);
      if (t > NOW - H) continue;
      addInteraction({ studentId: s.id, channel: replyCh, direction: "outbound", kind: replyCh === "phone" ? "Phone call" : "Message sent", body: pick(REPLY), authorId: owner, at: iso(t), delivery: "sent", simulated: true });
      // Walk forward through the stages, limited by how old the enquiry is.
      const path_ = ["contacted", "counselling_scheduled", "counselling_completed", "application_started", "application_submitted", "under_review", "admitted", "enrolled"];
      const goal = weighted([[0, 20], [1, 13], [2, 14], [3, 16], [4, 7], [5, 10], [6, 6], [7, 9]]);
      let stage = "contacted", since = t;
      for (let k = 1; k <= goal; k++) {
        const nt = addWorkingMinutes(t, 240 + rnd() * 2400, h); if (nt > NOW - 2 * H) break;
        run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,?,?,?,?,?)", uuid(), s.id, stage, path_[k]!, path_[k] === "admitted" ? "Offer approved by the admissions panel" : null, path_[k] === "admitted" ? lead(owner) : owner, iso(nt));
        stage = path_[k]!; since = t = nt;
        const ch = weighted<Channel>([["whatsapp", 40], ["phone", 24], ["email", 18], ["video", 8], ["sms", 6], ["walk_in", 4]]);
        if (rnd() < 0.8) addInteraction({ studentId: s.id, channel: ch, direction: "inbound", kind: ch === "phone" ? "Incoming call" : ch === "video" ? "Video session" : ch === "walk_in" ? "Campus visit" : "Message received", body: pick(BACK), at: iso(nt - H * 2), simulated: ch !== "walk_in", read: true });
        addInteraction({ studentId: s.id, channel: ch, direction: "outbound", kind: ch === "phone" ? "Phone call" : ch === "video" ? "Video session" : ch === "walk_in" ? "Campus visit" : "Message sent", body: pick(REPLY), authorId: owner, at: iso(nt), delivery: ["phone", "video", "walk_in"].includes(ch) ? null : "sent", simulated: ch !== "walk_in" });
      }
      const closed = rnd() < (age > 75 ? 0.85 : 0.17) && !["admitted", "enrolled", "under_review"].includes(stage) && age > 12;
      if (closed) { const ct = Math.min(since + 6 * D, NOW - D); run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,reason,by_user,at) VALUES(?,?,?,'closed',?,?,?)", uuid(), s.id, stage, pick(["Chose another institution", "Not eligible for this intake", "No reply after repeated attempts", "Deferred to next year"]), owner, iso(ct)); stage = "closed"; since = ct; }
      // Older active cases are kept recent, because a live desk would have touched them.
      if (!["enrolled", "closed", "admitted"].includes(stage) && NOW - since > 9 * D && rnd() < 0.86) since = NOW - rnd() * 6 * D;
      run("UPDATE students SET stage=?, stage_since=?, priority=? WHERE id=?", stage, iso(since), weighted([["high", 18], ["normal", 68], ["low", 14]]), s.id);
      const sub = ["application_submitted", "under_review", "admitted", "enrolled"].includes(stage);
      for (const a of APPLICATION_ITEMS) if (sub || (stage === "application_started" && rnd() < 0.55)) run("UPDATE application_items SET done=1, updated_at=?, updated_by=? WHERE student_id=? AND item=?", iso(since), owner, s.id, a.id);
      if (stage === "admitted" && age > 90) { stage = "enrolled"; run("INSERT INTO stage_history(id,student_id,from_stage,to_stage,by_user,at) VALUES(?,?,'admitted','enrolled',?,?)", uuid(), s.id, owner, iso(since + 10 * D)); run("UPDATE students SET stage='enrolled', stage_since=? WHERE id=?", iso(since + 10 * D), s.id); }
      // Everything said before our latest reply has been read.
      run("UPDATE interactions SET read_at=occurred_at WHERE student_id=? AND read_at IS NULL", s.id);
      if (!["enrolled", "closed"].includes(stage)) {
        if (rnd() < 0.85) { const due = NOW + weighted([[-(1 + rnd() * 3) * D, 7], [-rnd() * 5 * H, 11], [rnd() * 7 * H, 18], [D * (1 + rnd() * 6), 67]]), q = 15 * 60_000, dueDay = Math.floor((due + 5.5 * H) / D) * D - 5.5 * H, day0 = Math.abs(due - NOW) < 0.75 * D ? Math.round(due / q) * q : Math.round((dueDay + (10 + rnd() * 7.5) * H) / q) * q; run("INSERT INTO followups(id,student_id,owner_id,type,priority,due_at,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)", uuid(), s.id, owner, stage === "application_started" ? "Document reminder" : stage === "counselling_scheduled" ? "Counselling session" : pick(["Call back", "Send information"]), weighted([["high", 25], ["normal", 65], ["low", 10]]), new Date(day0).toISOString(), owner, iso(since)); }
        if (rnd() < 0.13) { const ch = pick(["whatsapp", "email", "sms"] as const); addInteraction({ studentId: s.id, channel: ch, direction: "inbound", kind: "Message received", body: pick(BACK), at: iso(NOW - rnd() * 20 * H), simulated: true }); }
      }
      for (let k = 0; k < (rnd() < 0.5 ? 1 : 0); k++) run("INSERT INTO followups(id,student_id,owner_id,type,due_at,status,outcome,completed_at,created_by,created_at) VALUES(?,?,?,?,?,'completed',?,?,?,?)", uuid(), s.id, owner, "Call back", iso(t0 + 2 * D), pick(["Reached the student", "No answer", "Information sent"]), iso(t0 + 2 * D + rnd() * 5 * H), owner, iso(t0 + H));
      if (rnd() < 0.3) run("INSERT INTO notes(id,student_id,author_id,body,at) VALUES(?,?,?,?,?)", uuid(), s.id, owner, pick(["Prefers calls after 5 pm.", "Comparing us with two other institutions. Placement record matters most.", "Parents will join the next session.", "Has two years of work experience in retail."]), iso(t));
      if (rnd() < 0.06) { const other = eligible.find((c) => c !== owner && lead(c) === lead(owner)); if (other) { run("UPDATE students SET owner_id=? WHERE id=?", other, s.id); run("UPDATE followups SET owner_id=? WHERE student_id=? AND status='open'", other, s.id); run("INSERT INTO assignments(id,student_id,from_user,to_user,mode,reason,by_user,at) VALUES(?,?,?,?,'override','Leave cover',?,?)", uuid(), s.id, owner, other, lead(owner), iso(t)); } }
    }
    // Fixed stories used by the demo script and the tests.
    const mine = db.prepare("SELECT * FROM students WHERE owner_id='u-ananya' AND stage='contacted' ORDER BY created_at DESC LIMIT 3").all() as Row[];
    if (mine[0]) run("INSERT INTO reassign_requests(id,student_id,requested_by,reason,at) VALUES(?,?,'u-ananya','The student asked for a counsellor who has worked in finance.',?)", uuid(), mine[0].id, iso(NOW - 5 * H));
    if (mine[1]) savePreference(who("u-ananya"), mine[1].ref, { channel: "whatsapp", purpose: "admission", status: "opted_out", source: "Student asked by phone" }, mine[1]);
    const orig = db.prepare("SELECT s.* FROM students s WHERE owner_id IN ('u-dev','u-farhan') AND stage NOT IN ('closed','enrolled') ORDER BY created_at LIMIT 2").all() as Row[];
    orig.forEach((o, k) => { const n = o.name.split(" "); createLead(SYSTEM, { name: k ? `${n[1]} ${n[0]}` : `${n[0]} ${n[1]}`, phone: k ? "0000099871" : "00000" + get("SELECT phone_mask m FROM student_identity WHERE student_id=?", o.id)!.m.slice(-2) + "123", email: `${n[0]!.toLowerCase()}.new${k}@example.test`, programmeId: o.programme_id, campusId: o.campus_id, source: "whatsapp", language: o.language, message: "Hello, I had asked about admission earlier and wanted an update.", simulated: true, at: iso(NOW - (3 + k) * H) }); });
    const some = db.prepare("SELECT * FROM students WHERE owner_id IS NOT NULL AND stage IN ('contacted','application_started','counselling_completed') ORDER BY created_at LIMIT 5").all() as Row[];
    const kinds: [string, string, number][] = [["correction", "My surname is spelled wrongly on the record.", 27], ["access", "Please send me a copy of everything you hold about me.", 12], ["erasure", "I have joined another college. Please delete my details.", 6], ["opt_out", "Please stop sending me promotional messages.", 2], ["access", "What information do you have about my enquiry?", 34]];
    some.forEach((s, k) => createRequest(who("u-leela"), { studentRef: s.ref, type: kinds[k]![0], detail: kinds[k]![1], at: iso(NOW - kinds[k]![2] * D) }));

    // The student demo account belongs to one invented applicant, whatever happens to the case later.
    run("INSERT INTO settings(key,value) VALUES('demo_student',?)", (get("SELECT id FROM students WHERE owner_id='u-ananya' AND stage='application_started' ORDER BY ref LIMIT 1") ?? get("SELECT id FROM students WHERE owner_id='u-ananya' ORDER BY ref LIMIT 1"))!.id);
    audit(SYSTEM, { action: "Demo data loaded", targetType: "system", target: "EduCRM", reason: "Synthetic records only" });
  });
}
