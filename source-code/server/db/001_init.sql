-- EduCRM runtime schema (SQLite). The PostgreSQL target schema with row-level
-- security is in database/postgres/. Times are ISO-8601 UTC text.
CREATE TABLE teams (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE campuses (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE programmes (id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL);
CREATE TABLE users (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('counsellor','team_lead','manager','it_admin','privacy_officer')),
  team_id TEXT REFERENCES teams(id), active INTEGER NOT NULL DEFAULT 1,
  available INTEGER NOT NULL DEFAULT 1, capacity INTEGER NOT NULL DEFAULT 40 CHECK (capacity > 0),
  password_hash TEXT NOT NULL, totp_enc TEXT, totp_enabled INTEGER NOT NULL DEFAULT 0, totp_last_step INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0, locked_until TEXT, created_at TEXT NOT NULL);
CREATE TABLE user_programmes (user_id TEXT NOT NULL REFERENCES users(id), programme_id TEXT NOT NULL REFERENCES programmes(id), PRIMARY KEY (user_id, programme_id));
CREATE TABLE user_campuses (user_id TEXT NOT NULL REFERENCES users(id), campus_id TEXT NOT NULL REFERENCES campuses(id), PRIMARY KEY (user_id, campus_id));
CREATE TABLE user_languages (user_id TEXT NOT NULL REFERENCES users(id), language TEXT NOT NULL, PRIMARY KEY (user_id, language));

CREATE TABLE devices (id TEXT PRIMARY KEY, name TEXT NOT NULL, public_jwk TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active','revoked')), enrolled_at TEXT NOT NULL, last_seen_at TEXT, code_id TEXT);
CREATE TABLE enrol_codes (id TEXT PRIMARY KEY, code_hash TEXT NOT NULL UNIQUE, label TEXT NOT NULL, created_by TEXT REFERENCES users(id),
  created_at TEXT NOT NULL, expires_at TEXT NOT NULL, used_at TEXT);
CREATE TABLE auth_challenges (nonce TEXT PRIMARY KEY, device_id TEXT NOT NULL REFERENCES devices(id), expires_at TEXT NOT NULL);
CREATE TABLE sessions (id_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), device_id TEXT NOT NULL REFERENCES devices(id),
  csrf TEXT NOT NULL, ip TEXT NOT NULL, created_at TEXT NOT NULL, last_seen_at TEXT NOT NULL, expires_at TEXT NOT NULL, revoked_at TEXT);
CREATE INDEX sessions_user ON sessions(user_id, revoked_at);

CREATE TABLE students (id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  programme_id TEXT REFERENCES programmes(id), campus_id TEXT REFERENCES campuses(id),
  source TEXT NOT NULL, language TEXT NOT NULL DEFAULT 'English',
  stage TEXT NOT NULL DEFAULT 'new' CHECK (stage IN ('new','contacted','counselling_scheduled','counselling_completed','application_started','application_submitted','under_review','admitted','enrolled','closed')),
  stage_since TEXT NOT NULL, priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('high','normal','low')),
  owner_id TEXT REFERENCES users(id), first_response_at TEXT, last_interaction_at TEXT NOT NULL,
  legal_hold INTEGER NOT NULL DEFAULT 0, merged_into TEXT REFERENCES students(id), erased_at TEXT,
  version INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE INDEX students_owner ON students(owner_id, stage);
CREATE INDEX students_created ON students(created_at);
-- Contact identifiers live apart from the operational record, encrypted (AES-256-GCM).
-- *_bidx are keyed HMAC blind indexes: they allow exact matching without storing plaintext.
CREATE TABLE student_identity (student_id TEXT PRIMARY KEY REFERENCES students(id),
  phone_enc TEXT, email_enc TEXT, phone_bidx TEXT, email_bidx TEXT, phone_mask TEXT, email_mask TEXT);
CREATE INDEX identity_phone ON student_identity(phone_bidx);
CREATE INDEX identity_email ON student_identity(email_bidx);
CREATE TABLE user_conflicts (user_id TEXT NOT NULL REFERENCES users(id), student_id TEXT NOT NULL REFERENCES students(id), reason TEXT NOT NULL, PRIMARY KEY (user_id, student_id));

CREATE TABLE assignments (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), from_user TEXT REFERENCES users(id),
  to_user TEXT NOT NULL REFERENCES users(id), mode TEXT NOT NULL CHECK (mode IN ('suggested','override','self')),
  reason TEXT NOT NULL, factors TEXT NOT NULL DEFAULT '{}', by_user TEXT REFERENCES users(id), at TEXT NOT NULL);
CREATE INDEX assignments_student ON assignments(student_id, at);
CREATE TABLE reassign_requests (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), requested_by TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','approved','declined')), at TEXT NOT NULL, resolved_by TEXT REFERENCES users(id), resolved_at TEXT);
CREATE UNIQUE INDEX one_open_reassign ON reassign_requests(student_id) WHERE status = 'open';
CREATE TABLE stage_history (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), from_stage TEXT, to_stage TEXT NOT NULL,
  reason TEXT, by_user TEXT REFERENCES users(id), at TEXT NOT NULL);
CREATE INDEX stage_history_student ON stage_history(student_id, at);
CREATE TABLE notes (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), author_id TEXT NOT NULL REFERENCES users(id), body TEXT NOT NULL, at TEXT NOT NULL);
CREATE TABLE application_items (student_id TEXT NOT NULL REFERENCES students(id), item TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, updated_at TEXT, updated_by TEXT REFERENCES users(id), PRIMARY KEY (student_id, item));

CREATE TABLE interactions (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id),
  channel TEXT NOT NULL CHECK (channel IN ('phone','whatsapp','sms','email','website','chat','video','walk_in')),
  direction TEXT NOT NULL CHECK (direction IN ('inbound','outbound')), kind TEXT NOT NULL, body TEXT NOT NULL,
  author_id TEXT REFERENCES users(id), occurred_at TEXT NOT NULL, read_at TEXT,
  delivery TEXT CHECK (delivery IN ('queued','sent','delivered','failed')), simulated INTEGER NOT NULL DEFAULT 0, gateway_event_id TEXT);
CREATE INDEX interactions_student ON interactions(student_id, occurred_at);
CREATE TABLE gateway_events (id TEXT PRIMARY KEY, provider TEXT NOT NULL, channel TEXT NOT NULL, event_id TEXT NOT NULL,
  received_at TEXT NOT NULL, status TEXT NOT NULL CHECK (status IN ('accepted','processed','retry','needs_review','dead_letter')),
  attempts INTEGER NOT NULL DEFAULT 0, next_at TEXT, error TEXT, event_enc TEXT NOT NULL, student_id TEXT REFERENCES students(id), simulated INTEGER NOT NULL DEFAULT 0,
  UNIQUE (provider, event_id));
CREATE TABLE gateway_counters (channel TEXT NOT NULL, outcome TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, last_at TEXT, PRIMARY KEY (channel, outcome));
CREATE TABLE outbox (id TEXT PRIMARY KEY, interaction_id TEXT NOT NULL UNIQUE REFERENCES interactions(id), channel TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued','sent','failed')), attempts INTEGER NOT NULL DEFAULT 0, next_at TEXT NOT NULL, error TEXT);
CREATE TABLE chat_sessions (token_hash TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), created_at TEXT NOT NULL, expires_at TEXT NOT NULL);

CREATE TABLE followups (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), owner_id TEXT REFERENCES users(id),
  type TEXT NOT NULL, priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('high','normal','low')), due_at TEXT NOT NULL, note TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','completed','cancelled')), outcome TEXT, completed_at TEXT, created_by TEXT REFERENCES users(id), created_at TEXT NOT NULL);
CREATE INDEX followups_due ON followups(status, due_at);
CREATE INDEX followups_student ON followups(student_id);
CREATE TABLE duplicates (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), candidate_id TEXT NOT NULL REFERENCES students(id),
  score INTEGER NOT NULL, reasons TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','merged','distinct')),
  created_at TEXT NOT NULL, resolved_by TEXT REFERENCES users(id), resolved_at TEXT, resolution TEXT, UNIQUE (student_id, candidate_id));

CREATE TABLE preferences (id INTEGER PRIMARY KEY AUTOINCREMENT, student_id TEXT NOT NULL REFERENCES students(id), channel TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('admission','marketing')), status TEXT NOT NULL CHECK (status IN ('allowed','opted_out')),
  source TEXT NOT NULL, recorded_by TEXT REFERENCES users(id), recorded_at TEXT NOT NULL);
CREATE INDEX preferences_student ON preferences(student_id, channel, purpose, id);
CREATE TABLE notices (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id), version TEXT NOT NULL, language TEXT NOT NULL, given_via TEXT NOT NULL, at TEXT NOT NULL);
CREATE TABLE privacy_requests (id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, student_id TEXT NOT NULL REFERENCES students(id),
  type TEXT NOT NULL CHECK (type IN ('access','correction','erasure','opt_out')), detail TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received','in_review','completed','declined')), identity_verified INTEGER NOT NULL DEFAULT 0,
  owner_id TEXT REFERENCES users(id), received_at TEXT NOT NULL, due_at TEXT NOT NULL, closed_at TEXT, resolution TEXT, version INTEGER NOT NULL DEFAULT 1);
CREATE TABLE privacy_events (id TEXT PRIMARY KEY, request_id TEXT NOT NULL REFERENCES privacy_requests(id), what TEXT NOT NULL, by_user TEXT REFERENCES users(id), at TEXT NOT NULL);

CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE idempotency (key TEXT PRIMARY KEY, response TEXT NOT NULL, at TEXT NOT NULL);
CREATE TABLE counters (name TEXT PRIMARY KEY, n INTEGER NOT NULL);
CREATE TABLE audit_events (seq INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, actor_id TEXT, actor TEXT NOT NULL, role TEXT NOT NULL,
  action TEXT NOT NULL, target_type TEXT NOT NULL, target TEXT NOT NULL, result TEXT NOT NULL CHECK (result IN ('allowed','denied','alert')),
  reason TEXT, ip TEXT, device_id TEXT, prev_hash TEXT NOT NULL, hash TEXT NOT NULL);
CREATE INDEX audit_target ON audit_events(target, seq);
CREATE INDEX audit_result ON audit_events(result, at);
CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit_events BEGIN SELECT RAISE(ABORT, 'audit_events is append-only'); END;
CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit_events BEGIN SELECT RAISE(ABORT, 'audit_events is append-only'); END;
