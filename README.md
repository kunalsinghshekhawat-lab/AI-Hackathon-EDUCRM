# EduCRM

An admissions CRM for the NOVA '26 AI Hackathon, IIM Bangalore. Every channel reaches one student timeline, and student data is designed to open only on registered office devices, on the office network.

**All students are invented. This is a demonstration, not ready for real student data.**

![A student's page](documents/images/student.png)

## How to run it

**Download `index.html` and double-click it.** It opens in Chrome or Edge. There is nothing to install.

1. Press **Register this browser**.
2. Pick a person, for example Ananya, a counsellor. No password is needed.
3. Open **Case checklist** in the menu. It takes you to each point of the case as the right person.

**On a phone:** open the web link in Chrome or Safari. Sending the file itself is less reliable, because some phone viewers do not run web pages.

**For students:** press **Are you a student?** on the first screen, or add `#/enquire` to the address. They pick a course and send a question or start a live chat, with no login. **Open the student demo account** shows one invented applicant their own stage, documents and chat, and nothing else.

To put it online, open **Settings**, then **Pages**, choose the `main` branch and save. GitHub gives you the link.

## Two editions, same code

| | `index.html` | Server edition, in `source-code` |
|---|---|---|
| For | Seeing the product in seconds | Running it in an office |
| Security rules | Shown working, but inside your own browser, so they are **not real protection** | Enforced by the server, on every request |
| Data | Stays in your browser. The page is not allowed to send anything out | SQLite on the server, contacts encrypted |
| Run it | Double-click | See [`source-code/README.md`](source-code/README.md) |

## How it answers the case

| The case asks for | In EduCRM |
|---|---|
| Registered office devices only | The browser holds a key that cannot be exported. IT can withdraw a device at once |
| Office network only | The server checks the address on every staff request |
| Contacts masked | Encrypted. Seeing one needs a reason and lasts 30 seconds |
| Bulk export blocked | There is no export function, and mass viewing is stopped |
| Every view logged | A sealed audit trail that can be verified |
| Every channel through one gateway | Website form, live chat and walk-ins work. WhatsApp, SMS, email, phone and video companies are **simulated**, but pass through the real gateway |
| Lead capture and allocation | Suggests a counsellor and shows why |
| Counselling pipeline | Ten stages with allowed moves only |
| Role-based views | Counsellor, team lead and manager, plus IT and privacy |

## Documents

[Pitch deck](documents/Pitch-Deck.pptx) · [Architecture diagram](documents/Architecture-Diagram.svg) · [Security note, one page](documents/Security-Note.pdf) · [Cost per seat](documents/Cost-per-Seat.xlsx) · [Synthetic data sample](documents/Synthetic-Data-Sample.json) · [Test report](source-code/docs/TEST_REPORT.md) · [Limitations](source-code/docs/LIMITATIONS.md)

## Technology

TypeScript, React 19, Node.js and SQLite. A PostgreSQL 16 schema with row-level security is written and tested, but not connected. The product uses no AI model and sends nothing to one. Claude by Anthropic was used to build it.

The Inter and DM Sans typefaces are used under the SIL Open Font License 1.1.
