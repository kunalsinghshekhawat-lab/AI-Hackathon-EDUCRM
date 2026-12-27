# API reference

Generated from `server/src/index.ts` by `npm run docs:api`. 65 routes, plus the provider gateway.

## Rules for every request

- JSON in and out. Bodies over 256 KB are refused (413). Other content types are refused (415).
- Signed-in requests need the `educrm_session` cookie. Every change also needs the `X-CSRF-Token` header, whose value comes from `GET /api/me`.
- The session, user, registered device and office address are checked again on every request.
- Send `Idempotency-Key` on a POST to make a retry safe. The first answer is returned again for 24 hours.
- Records carry a `version`. Send it back with a change. If someone else changed the record first, the answer is 409.
- Lists return at most 50 rows. There is no export route.
- A record outside your scope gives the same 404 as one that does not exist. The attempt is logged.

## Errors

`{ "code": "invalid", "message": "Check the highlighted fields.", "fields": { "phone": "Enter a 10-digit phone number" }, "requestId": "..." }`

| Status | Meaning |
|---|---|
| 401 | Not signed in, session ended, or a webhook signature is wrong |
| 403 | Role not allowed, outside the office network, device not registered, or the student opted out |
| 404 | Not found, or not in your scope |
| 409 | Changed by someone else, already handled, or a possible duplicate |
| 422 | A value is missing or not valid. See `fields` |
| 423 | Account locked after five wrong passwords |
| 429 | Too many requests, reveals or profile views |

## Provider gateway

`POST /api/gateway/{whatsapp|phone|sms|email|video}`. Reached from outside the office, and authenticated by signature.

| Channel | Signature |
|---|---|
| WhatsApp | `X-Hub-Signature-256: sha256=HMAC(secret, raw body)`, the published Meta scheme. `GET` answers the subscription handshake |
| Others | `X-EduCRM-Timestamp` (Unix seconds, within 5 minutes) and `X-EduCRM-Signature: sha256=HMAC(secret, timestamp + "." + raw body)` |

Payload fields:

- **phone:** `call_id, from, caller_name, status, started_at, duration_seconds, summary`
- **sms:** `message_id, from, text, received_at`
- **email:** `message_id, from.email, from.name, subject, text, date`
- **video:** `event_id, attendee.email, attendee.name, ended_at, duration_minutes, summary`

These four are EduCRM's own neutral shapes. A real provider needs a small adapter in `server/src/gateway.ts` that maps its fields to them.

Every channel becomes one `ChannelEvent`: `provider, channel, eventId, occurredAt, kind, body, contact { name, phone, email }`. The pair `(provider, eventId)` is unique, so a repeated event is acknowledged and ignored. A failed event is retried up to five times, then moved to the failed queue with an alert.

## Routes

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/health` | Public | |
| GET | `/api/public/options` | Public | |
| POST | `/api/public/enquiry` | Public | |
| POST | `/api/public/chat` | Public | |
| POST | `/api/public/chat/messages` | Public | |
| GET | `/api/public/chat/messages` | Public | |
| GET | `/api/demo` | Public | Demo mode only |
| POST | `/api/demo/student` | Public | Demo mode only |
| GET | `/api/demo/student` | Public | Demo mode only |
| POST | `/api/demo/registration-code` | Public | Demo mode only |
| POST | `/api/devices/register` | Public | |
| POST | `/api/auth/challenge` | Public | |
| POST | `/api/auth/login` | Public | |
| POST | `/api/auth/logout` | Any signed-in user | |
| GET | `/api/me` | Any signed-in user | |
| GET | `/api/badges` | Any signed-in user | |
| POST | `/api/me/password` | Any signed-in user | |
| POST | `/api/me/totp` | Any signed-in user | |
| POST | `/api/me/totp/confirm` | Any signed-in user | |
| GET | `/api/dashboard` | Any signed-in user | |
| GET | `/api/students` | counsellor, team lead | |
| POST | `/api/students/check` | counsellor, team lead | |
| POST | `/api/students` | counsellor, team lead | |
| GET | `/api/students/:ref` | counsellor, team lead | |
| PATCH | `/api/students/:ref` | counsellor, team lead | |
| POST | `/api/students/:ref/reveal` | counsellor, team lead | |
| POST | `/api/students/:ref/stage` | counsellor, team lead | |
| POST | `/api/students/:ref/notes` | counsellor, team lead | |
| POST | `/api/students/:ref/application` | counsellor, team lead | |
| POST | `/api/students/:ref/preferences` | counsellor, team lead | |
| POST | `/api/students/:ref/messages` | counsellor, team lead | |
| POST | `/api/students/:ref/interactions` | counsellor, team lead | |
| POST | `/api/students/:ref/reassign-request` | counsellor, team lead | |
| POST | `/api/students/:ref/read` | counsellor, team lead | |
| GET | `/api/inbox` | counsellor, team lead | |
| GET | `/api/pipeline` | counsellor, team lead | |
| GET | `/api/followups` | counsellor, team lead | |
| POST | `/api/followups` | counsellor, team lead | |
| POST | `/api/followups/:id` | counsellor, team lead | |
| GET | `/api/allocation` | team lead | |
| GET | `/api/allocation/:ref` | team lead | |
| POST | `/api/allocation/assign-all` | team lead | |
| POST | `/api/allocation/:ref` | team lead | |
| POST | `/api/reassign-requests/:id/decline` | team lead | |
| POST | `/api/team/:id/availability` | team lead | |
| POST | `/api/duplicates/:id` | team lead | |
| POST | `/api/unmatched/:id` | team lead | |
| GET | `/api/analytics` | team lead, manager | |
| GET | `/api/settings` | team lead, manager | |
| PUT | `/api/settings` | manager | |
| GET | `/api/privacy` | privacy officer | |
| GET | `/api/privacy/:ref` | privacy officer | |
| POST | `/api/privacy` | privacy officer | |
| POST | `/api/students/:ref/privacy-request` | counsellor, team lead | |
| POST | `/api/privacy/:ref` | privacy officer | |
| GET | `/api/audit` | it admin, privacy officer | |
| POST | `/api/audit/verify` | it admin, privacy officer | |
| GET | `/api/security` | it admin, privacy officer | |
| POST | `/api/security/check` | it admin, privacy officer | |
| PUT | `/api/security/network` | it admin | |
| POST | `/api/security/registration-code` | it admin | |
| POST | `/api/security/devices/:id/revoke` | it admin | |
| POST | `/api/security/users` | it admin | |
| PATCH | `/api/security/users/:id` | it admin | |
| POST | `/api/simulate` | counsellor, team lead, it admin | Demo mode only |
