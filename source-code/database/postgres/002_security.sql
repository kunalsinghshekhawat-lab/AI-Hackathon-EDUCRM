-- Row-level security. The application connects as educrm_app, which owns nothing and cannot
-- bypass policies. Tables belong to a separate owner role that is used only for migrations:
-- the identity functions below run as that owner, so its credentials must never reach the app. It sets app.user_id at the start of each transaction (SET LOCAL).
BEGIN;
DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='educrm_app') THEN CREATE ROLE educrm_app NOLOGIN NOBYPASSRLS; END IF; IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='educrm_vault') THEN CREATE ROLE educrm_vault NOLOGIN NOBYPASSRLS; END IF; END $$;
-- Identity comes from the users table, not from values the caller supplies, so a caller cannot claim a role.
CREATE FUNCTION app.me() RETURNS app.users LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, app AS $$ SELECT u FROM app.users u WHERE u.id = nullif(current_setting('app.user_id', true), '')::uuid AND u.active $$;
CREATE FUNCTION app.can_see_student(inst uuid, owner uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, app AS $$
  SELECT coalesce((SELECT CASE m.role WHEN 'counsellor' THEN owner = m.id WHEN 'team_lead' THEN owner IS NULL OR EXISTS (SELECT 1 FROM app.users o WHERE o.id = owner AND o.team_id = m.team_id) ELSE false END FROM app.me() m WHERE m.institution_id = inst), false) $$;
-- security_invoker-style check for child rows: the student row must itself be visible.
CREATE FUNCTION app.student_visible(sid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = pg_catalog, app AS $$ SELECT EXISTS (SELECT 1 FROM app.students s WHERE s.id = sid) $$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA app FROM PUBLIC; GRANT EXECUTE ON FUNCTION app.me(), app.can_see_student(uuid, uuid), app.student_visible(uuid) TO educrm_app;
GRANT USAGE ON SCHEMA app TO educrm_app; GRANT USAGE ON SCHEMA vault TO educrm_vault;
DO $$ DECLARE t text; BEGIN FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='app' LOOP EXECUTE format('ALTER TABLE app.%I ENABLE ROW LEVEL SECURITY', t); END LOOP; END $$;
ALTER TABLE vault.student_identity ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON vault.student_identity TO educrm_vault;
CREATE POLICY vault_institution ON vault.student_identity TO educrm_vault USING (institution_id = nullif(current_setting('app.institution_id', true), '')::uuid);

GRANT SELECT ON app.institutions, app.teams, app.campuses, app.programmes, app.users, app.user_skills TO educrm_app;
CREATE POLICY inst ON app.institutions TO educrm_app USING (id = (SELECT institution_id FROM app.me()));
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['teams','campuses','programmes','users','user_skills'] LOOP EXECUTE format('CREATE POLICY same_institution ON app.%I TO educrm_app USING (institution_id = (SELECT institution_id FROM app.me()))', t); END LOOP; END $$;

GRANT SELECT, INSERT, UPDATE ON app.students TO educrm_app;
CREATE POLICY student_read ON app.students FOR SELECT TO educrm_app USING (app.can_see_student(institution_id, owner_id));
CREATE POLICY student_add ON app.students FOR INSERT TO educrm_app WITH CHECK (app.can_see_student(institution_id, owner_id));
CREATE POLICY student_change ON app.students FOR UPDATE TO educrm_app USING (app.can_see_student(institution_id, owner_id)) WITH CHECK (app.can_see_student(institution_id, owner_id));
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['assignments','stage_history','notes','application_items','interactions','followups','preferences','notices'] LOOP
  EXECUTE format('GRANT SELECT, INSERT%s ON app.%I TO educrm_app', CASE WHEN t IN ('application_items','interactions','followups') THEN ', UPDATE' ELSE '' END, t);
  EXECUTE format('CREATE POLICY through_student ON app.%I TO educrm_app USING (app.student_visible(student_id)) WITH CHECK (app.student_visible(student_id) AND institution_id = (SELECT institution_id FROM app.me()))', t); END LOOP; END $$;
GRANT SELECT, INSERT, UPDATE ON app.privacy_requests TO educrm_app;
CREATE POLICY privacy_officer ON app.privacy_requests TO educrm_app USING (EXISTS (SELECT 1 FROM app.me() m WHERE m.role='privacy_officer' AND m.institution_id = privacy_requests.institution_id));
GRANT SELECT ON app.devices TO educrm_app;
CREATE POLICY it_devices ON app.devices TO educrm_app USING (EXISTS (SELECT 1 FROM app.me() m WHERE m.role IN ('it_admin','privacy_officer') AND m.institution_id = devices.institution_id));
-- Audit: anyone may add an entry as themselves, two roles may read, nobody may change or delete.
GRANT SELECT, INSERT ON app.audit_events TO educrm_app;
CREATE POLICY audit_add ON app.audit_events FOR INSERT TO educrm_app WITH CHECK (EXISTS (SELECT 1 FROM app.me() m WHERE m.institution_id = audit_events.institution_id AND m.id = audit_events.actor_id));
CREATE POLICY audit_read ON app.audit_events FOR SELECT TO educrm_app USING (EXISTS (SELECT 1 FROM app.me() m WHERE m.role IN ('it_admin','privacy_officer') AND m.institution_id = audit_events.institution_id));
CREATE FUNCTION app.block_change() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'audit_events is append-only'; END $$;
CREATE TRIGGER audit_append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON app.audit_events FOR EACH STATEMENT EXECUTE FUNCTION app.block_change();
-- Managers read totals through a view that returns no identifiers and hides groups under 10.
CREATE VIEW app.funnel_totals WITH (security_barrier) AS SELECT s.institution_id, p.code AS programme, s.source, s.stage, count(*) AS students FROM app.students s LEFT JOIN app.programmes p ON p.id = s.programme_id WHERE s.merged_into IS NULL AND EXISTS (SELECT 1 FROM app.me() m WHERE m.role='manager' AND m.institution_id = s.institution_id) GROUP BY 1,2,3,4 HAVING count(*) >= 10;
GRANT SELECT ON app.funnel_totals TO educrm_app;
-- sessions, provider_accounts, gateway_events and outbox have no policy, so educrm_app cannot read them.
COMMIT;
