# Architecture

![Architecture](../../documents/Architecture-Diagram.svg)

## Shape

One Node.js process serves the API and the web app, with one database file. Code is split by subject, not by layer:

| File in `server/src` | Subject |
|---|---|
| `core.ts` | Settings, database, encryption, audit, rate limits |
| `policy.ts` | Roles, record scope, office network. The only place that decides access |
| `auth.ts` | Device registration, sign-in, sessions, two-step codes, users |
| `students.ts` | Capture, directory, Student 360, reveal, duplicates, preferences |
| `allocation.ts` | Suggestions, assignment, reassignment |
| `pipeline.ts` | Stages, checklist, follow-ups |
| `gateway.ts` | Channel adapters, event store, inbox, outgoing queue, live chat |
| `privacy.ts` | Data requests and erasure |
| `analytics.ts` | Totals and role home pages |
| `sla.ts` | Working-hours arithmetic |
| `index.ts` | Routes, validation, security headers |

The web app is in `web/src`. `docs/API.md` is generated from the route table.

## Decisions

| Decision | Why | Cost |
|---|---|---|
| One application, not services | Small team, simple transactions, one thing to run | Scale up before scaling out |
| SQLite | Starts with one command, no install | One server, one writer at a time. Not for a multi-campus launch |
| No runtime packages | Nothing to install, small attack surface. React, zod and icons are bundled at build time | We maintain a small router ourselves |
| React with esbuild | Builds in under a second. Vite was not available offline | No hot reload |
| Access checked in SQL | A missed check returns no rows, not all rows | Every student query must use `scope()` |
| Device key in the browser | Works on any office computer without extra software | Proves identity, not health. Clearing browser data means registering again |
| Contacts encrypted by the application | A stolen database file does not reveal them | Search by phone needs an exact match. Names, notes and messages are not encrypted this way |
| Events stored before processing | A crash or repeat never loses or doubles a message | Extra table and worker |

## How a provider message travels

1. The gateway checks the signature and, where the provider supplies one, the timestamp.
2. An adapter turns the payload into a `ChannelEvent`.
3. The event is stored, encrypted, under a unique `(provider, eventId)`. A repeat stops here.
4. In one transaction, the contact is matched. No match creates a student. One match adds to the timeline. Several matches wait for a team lead.
5. A failure is retried with growing delays, five times, then marked failed with an alert.

Outgoing messages use the same idea: the consent check, the timeline entry and the queue entry are saved together, then the worker sends.

## Data

The runtime schema is `server/db/001_init.sql`. The PostgreSQL target is `database/postgres/`.

| Group | Tables |
|---|---|
| People and access | users, teams, user_programmes, user_campuses, user_languages, user_conflicts, devices, enrol_codes, auth_challenges, sessions |
| Students | students, student_identity (encrypted), notes, application_items, duplicates |
| Work | assignments, reassign_requests, stage_history, followups |
| Channels | interactions, gateway_events, gateway_counters, outbox, chat_sessions |
| Governance | preferences, notices, privacy_requests, privacy_events, audit_events, settings |

- A student has one owner and one stage. The two never affect each other.
- `version` on a student stops two people overwriting each other.
- History tables are only added to.
- Staff-facing links use a reference such as EDU-26001, never a database id.

### PostgreSQL access policies

The app signs in as `educrm_app`, which owns nothing. It names the user at the start of each transaction, and the database looks up that person's role and team itself.

| Role | Students | Messages, notes, follow-ups | Data requests | Audit |
|---|---|---|---|---|
| Counsellor | Own | Through the student | None | Add own entries |
| Team lead | Own team and unassigned | Through the student | None | Add own entries |
| Manager | None. Totals view, groups of 10 or more | None | None | Add own entries |
| IT | None | None | None | Read |
| Privacy officer | None | None | Read and change | Read |

The contact table is in a separate schema that `educrm_app` cannot read. 24 tests check these rules.

## Scaling

| Stage | Shape |
|---|---|
| One college, about 25 seats | One server, as today |
| University, about 100 seats | App server and PostgreSQL server |
| Several campuses, about 500 seats | Two app servers, PostgreSQL with a standby, shared rate limits, `institution_id` policies |

Measured here with 8 signed-in users and 40 connections, on 2 processor cores with 236 students: about 320 successful page-data requests a second, half within 52 ms and 95% within 96 ms. The limiter was refusing further requests at the time. This is a rough check, not a capacity promise.
