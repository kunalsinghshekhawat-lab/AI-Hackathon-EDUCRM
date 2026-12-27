#!/usr/bin/env bash
# Loads the PostgreSQL schema into a throwaway server and checks its row-level security.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=${PG_BIN:-/usr/lib/postgresql/16/bin}; D=$(mktemp -d); RUN=""; if [ "$(id -u)" = 0 ]; then chown postgres "$D"; RUN="runuser -u postgres --"; fi
trap '$RUN $BIN/pg_ctl -D $D/db stop -m immediate >/dev/null 2>&1 || true; rm -rf $D' EXIT
$RUN $BIN/initdb -D $D/db -A trust >/dev/null; $RUN $BIN/pg_ctl -D $D/db -o "-k $D -p 55439 -c listen_addresses=''" -l $D/log -w start >/dev/null
# The tables belong to an ordinary owner: a superuser owner would hide mistakes in the policies.
P="psql -h $D -p 55439 -U postgres -v ON_ERROR_STOP=1 -qAt"; $P -c "CREATE ROLE educrm_owner LOGIN CREATEROLE NOSUPERUSER" -c "CREATE DATABASE educrm OWNER educrm_owner" >/dev/null
P="psql -h $D -p 55439 -U educrm_owner -d educrm -v ON_ERROR_STOP=1 -qAt"
$P < database/postgres/001_schema.sql; $P < database/postgres/002_security.sql; $P < tests/rls-seed.sql
pass=0; fail=0; mkdir -p test-results; : > test-results/rls.txt
as() { ${P/educrm_owner -d/postgres -d} 2>&1 -c "BEGIN" -c "SET LOCAL ROLE educrm_app" -c "SET LOCAL app.user_id='$1'" -c "$2" -c "ROLLBACK" || true; }
check() { local got; got=$(as "$2" "$3"); if [[ "$got" == $4 ]]; then pass=$((pass+1)); echo "ok   $1" | tee -a test-results/rls.txt; else fail=$((fail+1)); echo "FAIL $1 (got: $got)" | tee -a test-results/rls.txt; fi; }
A=00000000-0000-0000-0000-0000000000; ANA=${A}a1; DEV=${A}a2; LEAD=${A}a3; MGR=${A}a4; IT=${A}a5; PRIV=${A}a6; JO=${A}a7; OTHER=${A}b1
check "Counsellor reads only their own students" $ANA "SELECT count(*) FROM app.students" 12
check "Counsellor cannot read a colleague's student by id" $ANA "SELECT count(*) FROM app.students WHERE owner_id='$DEV'" 0
check "Team lead reads the team and unassigned students, not the other team" $LEAD "SELECT count(*) FROM app.students" 15
check "Manager reads no student rows" $MGR "SELECT count(*) FROM app.students" 0
check "Manager reads totals of 10 or more only" $MGR "SELECT count(*), min(students) FROM app.funnel_totals" "1|1[0-9]"
check "Counsellor gets nothing from the totals view" $ANA "SELECT count(*) FROM app.funnel_totals" 0
check "IT administrator reads no student rows" $IT "SELECT count(*) FROM app.students" 0
check "Another institution's lead sees only their own institution" $OTHER "SELECT count(*), min(name) FROM app.students" "1|Other College Student"
check "No user set means no rows" "" "SELECT count(*) FROM app.students" 0
check "An unknown user sees no rows" 00000000-0000-0000-0000-0000000000ff "SELECT count(*) FROM app.students" 0
check "Messages follow the student's visibility" $DEV "SELECT count(*) FROM app.interactions" 0
check "Counsellor cannot add a note to a student they cannot see" $DEV "INSERT INTO app.notes(institution_id,student_id,author_id,body) SELECT '${A}01','${A}c1','$DEV','x'" "*row-level security*"
check "Counsellor cannot give a student away" $ANA "UPDATE app.students SET owner_id='$DEV' WHERE id='${A}c1'" "*row-level security*"
check "Student rows cannot be deleted" $LEAD "DELETE FROM app.students" "*permission denied for *"
check "Contact vault is closed to the application role" $ANA "SELECT count(*) FROM vault.student_identity" "*permission denied for *"
check "Provider secrets table is closed" $IT "SELECT count(*) FROM app.provider_accounts" "*permission denied for *"
check "Audit entries can be added as yourself" $ANA "INSERT INTO app.audit_events(institution_id,actor_id,actor,role,action,target_type,target,result,prev_hash,hash) VALUES('${A}01','$ANA','a','counsellor','x','x','x','allowed','','')" ""
check "Audit entries cannot be added as someone else" $ANA "INSERT INTO app.audit_events(institution_id,actor_id,actor,role,action,target_type,target,result,prev_hash,hash) VALUES('${A}01','$DEV','a','counsellor','x','x','x','allowed','','')" "*row-level security*"
check "Audit entries cannot be changed" $IT "UPDATE app.audit_events SET actor='x'" "*permission denied for *"
check "Counsellor cannot read the audit trail" $ANA "SELECT count(*) FROM app.audit_events" 0
check "Privacy officer reads data requests" $PRIV "SELECT count(*) FROM app.privacy_requests" 1
check "Counsellor cannot read data requests" $ANA "SELECT count(*) FROM app.privacy_requests" 0
check "A role cannot be claimed through a session setting" $ANA "SET LOCAL app.role='team_lead'; SELECT count(*) FROM app.students" 12
got=$($P -c "UPDATE app.audit_events SET actor='x'" 2>&1 || true); if [[ "$got" == *append-only* ]]; then pass=$((pass+1)); echo "ok   Even the database owner is stopped by the append-only trigger" | tee -a test-results/rls.txt; else fail=$((fail+1)); echo "FAIL owner trigger ($got)" | tee -a test-results/rls.txt; fi
echo "$pass passed, $fail failed"; [ $fail = 0 ]
