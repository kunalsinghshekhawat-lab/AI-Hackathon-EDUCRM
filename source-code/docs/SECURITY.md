# Security and privacy

## What is enforced

Each row is code on the server, not a switch on a page, and each has tests in [TEST_REPORT.md](TEST_REPORT.md).

| Control | How it works |
|---|---|
| Registered device | The browser creates a key pair whose private half cannot be exported. IT issues a one-time code, valid 30 minutes. Each sign-in signs a fresh challenge. Withdrawing a device ends its sessions at the next request |
| Office network | The server compares the caller's address with the approved ranges on every staff request. IT changes the ranges and cannot lock themselves out |
| Sign-in | scrypt password hashes, lockout after five failures, same answer for unknown accounts, optional six-digit app codes |
| Session | Random token stored only as a hash. HttpOnly, SameSite=Strict cookie. Ends after 30 idle minutes or 8 hours |
| Role and scope | One permission table, plus a scope added to every student query. Outside scope looks the same as not existing |
| Contact details | AES-256-GCM, separate table, masked everywhere. A reveal needs a reason, lasts 30 seconds on screen, 15 an hour |
| No export | No export route. 50 rows a page. An alert and a stop at 120 profiles an hour |
| Consent | The server refuses a message that the student has opted out of |
| Webhooks | HMAC signature, five-minute window, each event accepted once |
| Forms and pages | Validation of every body, same-origin check and CSRF token, no inline script, all text escaped |
| Audit | Written by the server. Database triggers refuse edits. Each entry carries a keyed seal of the one before, so changes and removals show |
| Erasure | Removes name, contacts, message text, notes and stored events. Blocked by a legal hold |
| Production start | Refuses to start without a data key. Demo routes do not exist |

## "No data leaves the office": what is true

The record system can run entirely on an office server. But a WhatsApp message has to pass through Meta, and an SMS through a telecom company. So:

| Goes out | To | What |
|---|---|---|
| A message to a student | That channel's provider | Phone or email, and the message text |
| A reply in live chat | The student's browser | The reply |
| Nothing else | | No profile, notes, stage, history or analytics. No AI provider. No outside fonts or scripts |

In this version nothing goes to a provider, because sending is simulated.

To cut this further: keep message text general, avoid documents over chat channels, use the office phone system, and sign processor contracts that cover region and deletion. If the institution's rule is truly zero, then WhatsApp, SMS and cloud email cannot be used, and website, chat and walk-in still can.

## What these controls do not stop

| Risk | Why it remains | What helps |
|---|---|---|
| Photographing the screen or writing numbers down | No software can stop it | Masking means there is rarely a number to copy. Reveals are limited and named |
| An infected but registered computer | We check which browser it is, not its health | Device management and antivirus |
| A stolen session cookie used from inside the office | The key is checked at sign-in, not on each request | Short sessions, HTTPS, device-bound requests planned |
| A database administrator | Names, messages and notes are readable in the database file | Disk encryption, few administrators, keys in a KMS |
| Someone with both the database and the key | They could rebuild the audit seals | Send a copy of the latest seal to outside storage each day |
| A stranger typing a student's number into web chat | Chat visitors are not verified. Their message joins that student's timeline | Staff treat chat identity as unverified. One-time codes are planned |

## AI

There is no AI in this version, and no data goes to any model. The "next step" on a student is a fixed rule with its reason shown.

If AI is added, limit it to summaries and drafts that a person approves. Check access before fetching records, remove identifiers first, treat student text as untrusted, and log the model and version. Never use it to score students or decide admission.

## DPDP Act

The main duties are due to apply from 13 May 2027, with penalties up to ₹250 crore for failing to keep reasonable safeguards. Rule 14(3) sets 90 days to answer a data request. EduCRM supports notices, preferences, access, correction, erasure and logs. That is support, not compliance. The institution needs legal advice on its lawful basis, children's data, retention, breach reporting and processor contracts.

## Zero Trust checklist from the brief

| Item | State |
|---|---|
| 1 Institution authentication, 2 SSO | Own accounts. **SSO not built** |
| 2 MFA | Built, optional |
| 3 Role and attribute checks | Built |
| 4 Row-level security | Written and tested in PostgreSQL. **Not in use** |
| 5 Device posture | Identity built. **Health not built** |
| 6 Private ingress | Network rule built. Placement depends on the site |
| 7 to 11 Masking, reveal, no export, rate limits, sessions | Built. Rate limits are per server |
| 12 to 16 CSRF, XSS, signatures, replay, idempotency | Built |
| 17 Encryption in transit | Supported. Needs a certificate |
| 18 Encryption at rest | Contacts and stored events. Use disk encryption for the rest |
| 19 Managed secrets | Read from the environment. **No KMS** |
| 20 Append-only audit | Built. **No outside archive** |
| 21 Backup and recovery | Procedure written. **Not automated** |
| 22 Monitoring | Structured logs and alerts in the app. **No outside monitoring** |
| 23 Retention | **Not automated.** Erasure on request works |
| 24 Vendor governance | Table in the PostgreSQL schema only |
