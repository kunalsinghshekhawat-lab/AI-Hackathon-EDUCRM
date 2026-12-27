// Creates the first device registration code on a new installation. Run on the server, with the server started once.
import { DatabaseSync } from "node:sqlite"; import * as crypto from "node:crypto"; import * as path from "node:path";
const db = new DatabaseSync(path.join(process.env.DATA_DIR ?? "data", "educrm.db"));
if (db.prepare("SELECT 1 FROM devices WHERE status='active'").get()) { console.error("A device is already registered. Create more codes in the Security centre."); process.exit(1); }
const code = Array.from(crypto.randomBytes(10), (b) => "ABCDEFGHJKMNPQRSTVWXYZ23456789"[b % 30]).join("").replace(/(.{5})/, "$1-"), now = Date.now();
db.prepare("INSERT INTO enrol_codes(id,code_hash,label,created_at,expires_at) VALUES(?,?,?,?,?)").run(crypto.randomUUID(), crypto.createHash("sha256").update(code).digest("hex"), "First device", new Date(now).toISOString(), new Date(now + 30 * 60_000).toISOString());
console.log(`Registration code: ${code}\nEnter it on the sign-in page within 30 minutes. It works once.`);
