// Builds docs/API.md from the route table in the source, so the document cannot drift from the code.
import * as fs from "node:fs";
const src = fs.readFileSync("server/src/index.ts", "utf8"), pol = fs.readFileSync("server/src/policy.ts", "utf8");
const perms = Object.fromEntries([...pol.matchAll(/^  "([\w.]+)": \[(.*?)\]/gm)].map((m) => [m[1], m[2].replace(/"/g, "").replace(/_/g, " ")]));
const rows = src.split("\n").flatMap((l) => { const m = /route\("(\w+) ([^"]+)", "([\w.-]+)"/.exec(l); return m ? [`| ${m[1]} | \`${m[2]}\` | ${m[3] === "public" ? "Public" : m[3] === "signed-in" ? "Any signed-in user" : perms[m[3]]} |${l.trimStart().startsWith("if (config.demo)") ? " Demo mode only |" : " |"}`] : []; });
fs.writeFileSync("docs/API.md", `# API reference

Generated from \`server/src/index.ts\` by \`npm run docs:api\`. ${rows.length} routes, plus the provider gateway.

## Rules for every request

- JSON in and out. Bodies over 256 KB are refused (413). Other content types are refused (415).
- Signed-in requests need the \`educrm_session\` cookie. Every change also needs the \`X-CSRF-Token\` header, whose value comes from \`GET /api/me\`.
- The session, user, registered device and office address are checked again on every request.
- Send \`Idempotency-Key\` on a POST to make a retry safe. The first answer is returned again for 24 hours.
- Records carry a \`version\`. Send it back with a change. If someone else changed the record first, the answer is 409.
- Lists return at most 50 rows. There is no export route.
- A record outside your scope gives the same 404 as one that does not exist. The attempt is logged.

## Errors

\`{ "code": "invalid", "message": "Check the highlighted fields.", "fields": { "phone": "Enter a 10-digit phone number" }, "requestId": "..." }\`

| Status | Meaning |
|---|---|
| 401 | Not signed in, session ended, or a webhook signature is wrong |
| 403 | Role not allowed, outside the office network, device not registered, or the student opted out |
| 404 | Not found, or not in your scope |
| 409 | Changed by someone else, already handled, or a possible duplicate |
| 422 | A value is missing or not valid. See \`fields\` |
| 423 | Account locked after five wrong passwords |
| 429 | Too many requests, reveals or profile views |

## Provider gateway

\`POST /api/gateway/{whatsapp|phone|sms|email|video}\`. Reached from outside the office, and authenticated by signature.

| Channel | Signature |
|---|---|
| WhatsApp | \`X-Hub-Signature-256: sha256=HMAC(secret, raw body)\`, the published Meta scheme. \`GET\` answers the subscription handshake |
| Others | \`X-EduCRM-Timestamp\` (Unix seconds, within 5 minutes) and \`X-EduCRM-Signature: sha256=HMAC(secret, timestamp + "." + raw body)\` |

Payload fields:

- **phone:** \`call_id, from, caller_name, status, started_at, duration_seconds, summary\`
- **sms:** \`message_id, from, text, received_at\`
- **email:** \`message_id, from.email, from.name, subject, text, date\`
- **video:** \`event_id, attendee.email, attendee.name, ended_at, duration_minutes, summary\`

These four are EduCRM's own neutral shapes. A real provider needs a small adapter in \`server/src/gateway.ts\` that maps its fields to them.

Every channel becomes one \`ChannelEvent\`: \`provider, channel, eventId, occurredAt, kind, body, contact { name, phone, email }\`. The pair \`(provider, eventId)\` is unique, so a repeated event is acknowledged and ignored. A failed event is retried up to five times, then moved to the failed queue with an alert.

## Routes

| Method | Path | Who | Notes |
|---|---|---|---|
${rows.join("\n")}
`);
console.log(rows.length + " routes documented");
