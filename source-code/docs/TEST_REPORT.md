# Test report

Written by `npm run report` from the results of the run, not by hand.

- **Run:** 2026-12-27 14:25 UTC
- **Machine:** Linux x64, Node 22.24.0, postgres (PostgreSQL) 16.16 (Ubuntu 16.16-0ubuntu0.24.04.1), Chromium through Playwright
- **Result: 210 of 210 passed.** Remaining defects from these tests: none.
- **Type check:** passed, with strict settings. React's own types were not available, so component attributes are checked against a small stand-in (`types/react.d.ts`).
- **Code scan:** 63 files checked, 0 findings (2 reviewed and allowed). Runtime dependencies to install: 0. Non-Node imports left in the server bundle: 0.

| Suite | Passed | Failed |
|---|---|---|
| Unit: rules and storage | 16 | 0 |
| Integration: the real server over HTTP | 58 | 0 |
| Database: PostgreSQL row-level security | 24 | 0 |
| End to end: a real browser with the server | 51 | 0 |
| Single page: its parts compared with Node | 7 | 0 |
| Single page: index.html opened as a file in a real browser | 54 | 0 |

## Not run

These need tools or access that this environment did not have. Do not read them as passed.

| Check | Why | Do this next |
|---|---|---|
| Dependency vulnerability audit | No access to the npm registry | `npm install` then `npm audit`. The running server needs no installed packages. React, zod and react-icons are bundled into it |
| axe-core accessibility scan | Package not available | Run axe on each page. The built-in checks here cover names, labels, headings, contrast, text size, target size and sideways scrolling, not the whole of WCAG |
| Screen reader test | Needs a person | Test the main workflows with NVDA on Windows |
| Firefox, Safari and real phones | Only Chromium was available | Test sign-in first, because it depends on browser key storage |
| Windows start file and Docker image | No Windows machine or Docker build here | Double-click `start-windows.bat`. Build the image once |
| Penetration test | Needs an independent tester | Required before real student data |

## Results

"As expected" means every assertion in the test held. The expected result is stated in the test case.

### Unit: rules and storage

| Test case and expected result | Actual result | Pass | Remaining defect |
|---|---|---|---|
| working minutes count only operating hours | As expected | Yes | None |
| adding working minutes is the inverse of counting them | As expected | Yes | None |
| one-time codes match RFC 6238 test vectors | As expected | Yes | None |
| office network rule handles IPv4, IPv6 and bad input | As expected | Yes | None |
| name matching ignores order and case but separates different people | As expected | Yes | None |
| phone numbers are normalised and masked | As expected | Yes | None |
| encryption is authenticated and never repeats | As expected | Yes | None |
| passwords are salted and verified | As expected | Yes | None |
| every stage move leads to a real stage, and admission needs a team lead | As expected | Yes | None |
| follow-ups fall into the right bucket | As expected | Yes | None |
| managers and IT have no permission that opens student records | As expected | Yes | None |
| allocation weights add up to 100 | As expected | Yes | None |
| audit entries cannot be changed or deleted, and tampering is detected | As expected | Yes | None |
| failed sends retry with a delay, then stop and are marked | As expected | Yes | None |
| a channel event that cannot be processed retries, then moves to the failed queue | As expected | Yes | None |
| demo data uses undiallable numbers and reserved email domains only | As expected | Yes | None |

### Integration: the real server over HTTP

| Test case and expected result | Actual result | Pass | Remaining defect |
|---|---|---|---|
| AUTH signed-out requests to every protected route are refused | As expected | Yes | None |
| AUTH wrong password is refused without saying which part was wrong | As expected | Yes | None |
| AUTH account locks after five wrong passwords, and IT can unlock it | As expected | Yes | None |
| DEVICE an unregistered device cannot start a sign-in | As expected | Yes | None |
| DEVICE a wrong key signature is refused even with the right password | As expected | Yes | None |
| DEVICE a challenge works once | As expected | Yes | None |
| DEVICE a registration code works once | As expected | Yes | None |
| DEVICE withdrawing a device ends its session on the next request | As expected | Yes | None |
| NETWORK an address outside the office range is refused, even with a valid session | As expected | Yes | None |
| NETWORK an administrator cannot lock themselves out | As expected | Yes | None |
| CSRF a change without the session token or from another site is refused | As expected | Yes | None |
| SESSION an idle session expires | As expected | Yes | None |
| SESSION the cookie is HttpOnly and SameSite=Strict | As expected | Yes | None |
| ROLES managers, IT and privacy cannot open student records | As expected | Yes | None |
| ROLES each restricted area is closed to the other roles | As expected | Yes | None |
| ROLES a privacy officer can read security settings but not change them | As expected | Yes | None |
| SCOPE a counsellor sees only their own students | As expected | Yes | None |
| SCOPE another counsellor's record looks the same as one that does not exist, and is logged | As expected | Yes | None |
| SCOPE a refused write leaves the record alone and is logged | As expected | Yes | None |
| SCOPE a team lead cannot reach the other team's students | As expected | Yes | None |
| PII phone and email are never in lists or profiles, and are encrypted at rest | As expected | Yes | None |
| PII a reveal needs a reason, returns the value and is logged | As expected | Yes | None |
| PII reveals stop at the hourly limit and raise an alert | As expected | Yes | None |
| EXPORT there is no export route and page size is capped | As expected | Yes | None |
| LEAD valid enquiry is saved and owned by the counsellor who captured it | As expected | Yes | None |
| LEAD bad input returns a message for each field | As expected | Yes | None |
| LEAD double submission creates one record | As expected | Yes | None |
| DUPLICATE an exact match is stopped, then flagged if saved anyway, then merged with history kept | As expected | Yes | None |
| DUPLICATE a match outside the counsellor's scope is mentioned without naming it | As expected | Yes | None |
| ALLOCATE the suggestion follows the hard rules and explains itself | As expected | Yes | None |
| ALLOCATE choosing someone else needs a reason, which is audited | As expected | Yes | None |
| ALLOCATE an unavailable counsellor is not suggested, and a conflict of interest blocks assignment | As expected | Yes | None |
| ALLOCATE reassignment moves open follow-ups and closes the request | As expected | Yes | None |
| STAGE rules: no skipping, reasons, session time, checklist, and team lead approval | As expected | Yes | None |
| CONCURRENCY of two people saving the same version, one wins and the other is told | As expected | Yes | None |
| FOLLOW-UP create, reschedule, complete, and refuse a past time | As expected | Yes | None |
| REPLY the first human reply stops the clock and moves the case to contacted | As expected | Yes | None |
| CONSENT a message to someone who opted out is refused by the server and logged | As expected | Yes | None |
| GATEWAY a signed provider event creates a student, and a second event joins the same timeline | As expected | Yes | None |
| GATEWAY the same event sent twice is stored once | As expected | Yes | None |
| GATEWAY forged, altered, unsigned and stale events are refused | As expected | Yes | None |
| GATEWAY the published WhatsApp payload and signature are accepted, receipts ignored, handshake answered | As expected | Yes | None |
| GATEWAY a contact shared by two students waits for a person to decide | As expected | Yes | None |
| PUBLIC the website form creates a lead with a notice record, and requires the notice | As expected | Yes | None |
| STUDENT the demo account sees only its own case, no notes or contacts, and a chat visitor cannot open that view | As expected | Yes | None |
| PUBLIC live chat works both ways and shows the visitor only this chat | As expected | Yes | None |
| PRIVACY a correction needs confirmed identity and changes the record | As expected | Yes | None |
| PRIVACY erasure removes identifiers and message text from the database; a legal hold blocks it | As expected | Yes | None |
| PRIVACY a copy request returns the data held, including contact details | As expected | Yes | None |
| ANALYTICS managers get totals with no student identity, and small groups are hidden | As expected | Yes | None |
| ANALYTICS figures match an independent query of the database | As expected | Yes | None |
| SETTINGS only managers change service targets, and the 90-day limit holds | As expected | Yes | None |
| ADMIN role changes are audited, sign the person out, and cannot target yourself | As expected | Yes | None |
| INPUT markup is stored as text and SQL characters are harmless | As expected | Yes | None |
| INPUT oversized, malformed and wrongly typed requests are refused cleanly | As expected | Yes | None |
| HEADERS security headers are set and files outside the web folder are not served | As expected | Yes | None |
| DURABILITY data and sessions survive a restart, and the audit trail still verifies | As expected | Yes | None |
| PRODUCTION the server refuses to start without a data key | As expected | Yes | None |

### Database: PostgreSQL row-level security

| Test case and expected result | Actual result | Pass | Remaining defect |
|---|---|---|---|
| Counsellor reads only their own students | As expected | Yes | None |
| Counsellor cannot read a colleague's student by id | As expected | Yes | None |
| Team lead reads the team and unassigned students, not the other team | As expected | Yes | None |
| Manager reads no student rows | As expected | Yes | None |
| Manager reads totals of 10 or more only | As expected | Yes | None |
| Counsellor gets nothing from the totals view | As expected | Yes | None |
| IT administrator reads no student rows | As expected | Yes | None |
| Another institution's lead sees only their own institution | As expected | Yes | None |
| No user set means no rows | As expected | Yes | None |
| An unknown user sees no rows | As expected | Yes | None |
| Messages follow the student's visibility | As expected | Yes | None |
| Counsellor cannot add a note to a student they cannot see | As expected | Yes | None |
| Counsellor cannot give a student away | As expected | Yes | None |
| Student rows cannot be deleted | As expected | Yes | None |
| Contact vault is closed to the application role | As expected | Yes | None |
| Provider secrets table is closed | As expected | Yes | None |
| Audit entries can be added as yourself | As expected | Yes | None |
| Audit entries cannot be added as someone else | As expected | Yes | None |
| Audit entries cannot be changed | As expected | Yes | None |
| Counsellor cannot read the audit trail | As expected | Yes | None |
| Privacy officer reads data requests | As expected | Yes | None |
| Counsellor cannot read data requests | As expected | Yes | None |
| A role cannot be claimed through a session setting | As expected | Yes | None |
| Even the database owner is stopped by the append-only trigger | As expected | Yes | None |

### End to end: a real browser with the server

| Test case and expected result | Actual result | Pass | Remaining defect |
|---|---|---|---|
| Device: an unregistered browser is asked to register before sign-in | As expected | Yes | None |
| Sign in: counsellor reaches a workspace with only their navigation | As expected | Yes | None |
| Navigation: every menu item opens its page and the browser back button works | As expected | Yes | None |
| Student creation: empty form shows field errors, corrected form saves | As expected | Yes | None |
| Duplicate warning: the same phone number is caught before saving | As expected | Yes | None |
| Student editing: changes are saved and shown | As expected | Yes | None |
| Contact reveal: masked first, reason required, then shown | As expected | Yes | None |
| Reply: message joins the timeline and moves the case to contacted | As expected | Yes | None |
| Interaction: a phone conversation can be recorded | As expected | Yes | None |
| Follow-up: schedule from the profile, complete from the list | As expected | Yes | None |
| Pipeline: the card menu moves a case and asks for a session time | As expected | Yes | None |
| Pipeline: dragging a card moves it | As expected | Yes | None |
| Search and filters: narrow the list, survive a refresh, and clear | As expected | Yes | None |
| Sorting and pages: sort by name, then go to page 2 | As expected | Yes | None |
| Gateway simulator: replay is ignored and tampering is rejected | As expected | Yes | None |
| Live chat: a visitor and a counsellor talk in real time | As expected | Yes | None |
| Allocation: the suggestion is explained and can be accepted | As expected | Yes | None |
| Allocation: a different choice demands a reason | As expected | Yes | None |
| Reassignment: a counsellor's request is resolved by the team lead | As expected | Yes | None |
| Duplicate review: merge two records | As expected | Yes | None |
| Manager: analytics load without any student reference | As expected | Yes | None |
| Role limits: opening a page for another role shows a clear message | As expected | Yes | None |
| Audit: events from this run are searchable and the trail verifies | As expected | Yes | None |
| Security: the access check gives the real decision | As expected | Yes | None |
| Privacy: a data copy request is verified, completed and closed | As expected | Yes | None |
| Student account: sees their own application and chats with the counsellor | As expected | Yes | None |
| Case checklist: opens the right page as the right person | As expected | Yes | None |
| Keyboard: skip link, dialog keeps focus inside, Escape closes and focus returns | As expected | Yes | None |
| Network failure: the page keeps its data, explains, and recovers | As expected | Yes | None |
| Server error: a failed save keeps the typed text | As expected | Yes | None |
| Expired session: returns to sign-in with an explanation | As expected | Yes | None |
| Accessibility and layout, desktop 1366: Ananya's pages | As expected, 6 pages | Yes | None |
| Accessibility and layout, desktop 1366: Rohan's pages | As expected, 5 pages | Yes | None |
| Accessibility and layout, desktop 1366: Priya's pages | As expected, 3 pages | Yes | None |
| Accessibility and layout, desktop 1366: Arvind's pages | As expected, 7 pages | Yes | None |
| Accessibility and layout, desktop 1366: Leela's pages | As expected, 4 pages | Yes | None |
| Accessibility and layout, tablet 820: Ananya's pages | As expected, 6 pages | Yes | None |
| Accessibility and layout, tablet 820: Rohan's pages | As expected, 5 pages | Yes | None |
| Accessibility and layout, tablet 820: Priya's pages | As expected, 3 pages | Yes | None |
| Accessibility and layout, tablet 820: Arvind's pages | As expected, 7 pages | Yes | None |
| Accessibility and layout, tablet 820: Leela's pages | As expected, 4 pages | Yes | None |
| Accessibility and layout, phone 390: Ananya's pages | As expected, 6 pages | Yes | None |
| Accessibility and layout, phone 390: Rohan's pages | As expected, 5 pages | Yes | None |
| Accessibility and layout, phone 390: Priya's pages | As expected, 3 pages | Yes | None |
| Accessibility and layout, phone 390: Arvind's pages | As expected, 7 pages | Yes | None |
| Accessibility and layout, phone 390: Leela's pages | As expected, 4 pages | Yes | None |
| Phone: menu opens, closes with Escape, and navigates | As expected | Yes | None |
| Phone: a form dialog fits the screen | As expected | Yes | None |
| Reduced motion: animations are off when requested | As expected | Yes | None |
| Speed: home page is usable within 2 seconds on this machine | As expected, 144 ms | Yes | None |
| No script errors in any page during the whole run | As expected | Yes | None |

### Single page: its parts compared with Node

| Test case and expected result | Actual result | Pass | Remaining defect |
|---|---|---|---|
| PAGE hashes, HMAC and key derivation match Node | As expected | Yes | None |
| PAGE AES-256-GCM matches Node, and a changed byte is refused | As expected | Yes | None |
| PAGE device signatures: real ones pass, altered ones fail | As expected | Yes | None |
| PAGE keys made for phone viewers sign correctly, checked by Node | As expected | Yes | None |
| PAGE address ranges match Node | As expected | Yes | None |
| PAGE database engine gives the same rows as SQLite | As expected | Yes | None |
| PAGE index.html is one file: no outside links to load, and its policy blocks the network | As expected | Yes | None |

### Single page: index.html opened as a file in a real browser

| Test case and expected result | Actual result | Pass | Remaining defect |
|---|---|---|---|
| Device: an unregistered browser is asked to register before sign-in | As expected | Yes | None |
| Sign in: counsellor reaches a workspace with only their navigation | As expected | Yes | None |
| Navigation: every menu item opens its page and the browser back button works | As expected | Yes | None |
| Student creation: empty form shows field errors, corrected form saves | As expected | Yes | None |
| Duplicate warning: the same phone number is caught before saving | As expected | Yes | None |
| Student editing: changes are saved and shown | As expected | Yes | None |
| Contact reveal: masked first, reason required, then shown | As expected | Yes | None |
| Reply: message joins the timeline and moves the case to contacted | As expected | Yes | None |
| Interaction: a phone conversation can be recorded | As expected | Yes | None |
| Follow-up: schedule from the profile, complete from the list | As expected | Yes | None |
| Pipeline: the card menu moves a case and asks for a session time | As expected | Yes | None |
| Pipeline: dragging a card moves it | As expected | Yes | None |
| Search and filters: narrow the list, survive a refresh, and clear | As expected | Yes | None |
| Sorting and pages: sort by name, then go to page 2 | As expected | Yes | None |
| Gateway simulator: replay is ignored and tampering is rejected | As expected | Yes | None |
| Live chat: a visitor and a counsellor talk in real time | As expected | Yes | None |
| Allocation: the suggestion is explained and can be accepted | As expected | Yes | None |
| Allocation: a different choice demands a reason | As expected | Yes | None |
| Reassignment: a counsellor's request is resolved by the team lead | As expected | Yes | None |
| Duplicate review: merge two records | As expected | Yes | None |
| Manager: analytics load without any student reference | As expected | Yes | None |
| Role limits: opening a page for another role shows a clear message | As expected | Yes | None |
| Audit: events from this run are searchable and the trail verifies | As expected | Yes | None |
| Security: the access check gives the real decision | As expected | Yes | None |
| Privacy: a data copy request is verified, completed and closed | As expected | Yes | None |
| Student account: sees their own application and chats with the counsellor | As expected | Yes | None |
| Case checklist: opens the right page as the right person | As expected | Yes | None |
| Keyboard: skip link, dialog keeps focus inside, Escape closes and focus returns | As expected | Yes | None |
| Accessibility and layout, desktop 1366: Ananya's pages | As expected, 6 pages | Yes | None |
| Accessibility and layout, desktop 1366: Rohan's pages | As expected, 5 pages | Yes | None |
| Accessibility and layout, desktop 1366: Priya's pages | As expected, 3 pages | Yes | None |
| Accessibility and layout, desktop 1366: Arvind's pages | As expected, 7 pages | Yes | None |
| Accessibility and layout, desktop 1366: Leela's pages | As expected, 4 pages | Yes | None |
| Accessibility and layout, tablet 820: Ananya's pages | As expected, 6 pages | Yes | None |
| Accessibility and layout, tablet 820: Rohan's pages | As expected, 5 pages | Yes | None |
| Accessibility and layout, tablet 820: Priya's pages | As expected, 3 pages | Yes | None |
| Accessibility and layout, tablet 820: Arvind's pages | As expected, 7 pages | Yes | None |
| Accessibility and layout, tablet 820: Leela's pages | As expected, 4 pages | Yes | None |
| Accessibility and layout, phone 390: Ananya's pages | As expected, 6 pages | Yes | None |
| Accessibility and layout, phone 390: Rohan's pages | As expected, 5 pages | Yes | None |
| Accessibility and layout, phone 390: Priya's pages | As expected, 3 pages | Yes | None |
| Accessibility and layout, phone 390: Arvind's pages | As expected, 7 pages | Yes | None |
| Accessibility and layout, phone 390: Leela's pages | As expected, 4 pages | Yes | None |
| Phone: menu opens, closes with Escape, and navigates | As expected | Yes | None |
| Phone: a form dialog fits the screen | As expected | Yes | None |
| Reduced motion: animations are off when requested | As expected | Yes | None |
| Speed: home page is usable within 2 seconds on this machine | As expected, 103 ms | Yes | None |
| Page: a change is still there after closing and reopening the file | As expected | Yes | None |
| Page: the audit trail verifies, and Start again restores fresh data | As expected | Yes | None |
| Page: the sign-in page links to the public page and back | As expected | Yes | None |
| Page: works in a phone file viewer with storage refused | As expected | Yes | None |
| Page: works in a phone file viewer with storage silent | As expected | Yes | None |
| Page: it cannot send anything over a network | As expected | Yes | None |
| No script errors in any page during the whole run | As expected | Yes | None |
