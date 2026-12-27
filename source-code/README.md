# EduCRM server edition and source code

`../index.html` is built from this folder. This server edition is the one that **enforces** the security rules.

**Run it:** install [Node.js](https://nodejs.org) 22.13 or newer, then double-click `start-windows.bat` (Windows) or run `sh start.sh` (macOS, Linux). Open http://localhost:4100. The page for students is http://localhost:4100/enquire.

**Change it:** `npm install`, then `npm run build` (writes `dist/` and `../index.html`), `npm test` and `npm run test:page`.

| Folder | What it holds |
|---|---|
| `server` | The server: rules, sign-in, gateway, audit trail, database |
| `web` | The screens |
| `browser` | What lets the server code run inside `index.html` |
| `database` | PostgreSQL schema with row-level security |
| `tests`, `scripts` | Tests and build |
| `docs` | [Architecture](docs/ARCHITECTURE.md), [security](docs/SECURITY.md), [API](docs/API.md), [test report](docs/TEST_REPORT.md), [limitations](docs/LIMITATIONS.md) |
| `dist` | The built server, ready to run |
