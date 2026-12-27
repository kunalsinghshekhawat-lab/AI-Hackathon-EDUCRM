# Known limitations

| Limitation | Effect | Severity | Next step |
|---|---|---|---|
| `index.html` runs its server code inside the browser | A skilled visitor can read or change the data in their own browser, so its security rules are a demonstration, not protection. It holds invented students only | High if misused, none for the demo | Run the server edition in `source-code` for real enforcement |
| `index.html` keeps data in each visitor's own browser | Two people do not see each other's changes, and the data starts fresh after 20 hours | Accepted for a demo | Server edition |
| `index.html` uses a short password hash and its own small database engine | Only the shown demo password is involved. The engine covers only the queries EduCRM makes | Accepted for a demo | Server edition uses scrypt and SQLite |
| Runs on SQLite, not PostgreSQL | One server, and the tested row policies are not in use | High for production, none for the demo | Convert database calls to async and connect to `database/postgres` |
| On a phone file viewer, `index.html` makes its device key in the page | Phones switch the protected key store off there, so that demo key could be copied | Accepted for a demo | Server edition always needs the protected key |
| The student account is a demo only | It opens one invented applicant without a password. It is switched off outside demo mode | Not built for real students | Add a one-time code sign-in before real use |
| WhatsApp, SMS, email, phone and video are simulated | No real message is sent or received | High for production | Open provider accounts, set webhook secrets, write senders and field mapping |
| WhatsApp adapter handles text only | Pictures, voice notes and buttons are refused | Medium | Extend the adapter |
| No SSO | Accounts must be removed by hand when staff leave | High for production | Connect OIDC |
| Device check proves identity, not health | An infected registered computer is accepted | High for production | Connect device management |
| Not penetration tested | Unknown weaknesses may exist | High for production | Independent test |
| No automatic backup or retention | Data loss, or data kept too long | High for production | Copy the database nightly, keep the key apart, and test a restore |
| Names, notes and message text are not encrypted by the app | Readable in a stolen file | Medium | Disk encryption |
| Data key is read from the environment | No rotation | Medium | KMS with key versions |
| Rate limits are held in memory | Reset on restart, not shared between servers | Medium | Shared store |
| Web chat visitors are not verified | A stranger can add a message to a known number's timeline | Medium | One-time code |
| No password reset by email | IT creates a new account or password | Medium | SSO removes the need |
| No screen for conflicts of interest or legal holds | The rules work, but the data is entered in the database | Low | Small admin form |
| Interface is in English only | Student language is recorded but not used in the interface | Low | Translate the public page first |
| Accessibility checked by script in Chromium only | Not a WCAG 2.2 AA claim | Medium | axe and a screen reader test |
| Public demo opens the network rule | Judges can reach it from anywhere. The app shows a warning | Accepted for a demo | Set `OFFICE_CIDRS` |
