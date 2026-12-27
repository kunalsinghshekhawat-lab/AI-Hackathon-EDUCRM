// Runs every test suite and writes docs/TEST_REPORT.md from what actually happened.
import { spawnSync } from "node:child_process"; import * as fs from "node:fs"; import * as os from "node:os";
const sh = (c, a) => spawnSync(c, a, { encoding: "utf8", maxBuffer: 1e8, env: { ...process.env, NODE_NO_WARNINGS: "1" } });
const ver = (c, a) => sh(c, a).stdout?.trim() ?? ""; fs.mkdirSync("test-results", { recursive: true });
sh("node", ["scripts/build.mjs"]);
const tc = sh("node_modules/.bin/tsc", ["--noEmit", "-p", "tsconfig.json"]);
const tap = (f) => { const o = sh("node", ["--test", "--test-reporter=tap", f]).stdout, out = []; let cur; for (const l of o.split("\n")) { const m = /^\s*(not )?ok \d+ - (.*)$/.exec(l); if (m && !/\.mjs$/.test(m[2])) out.push((cur = { name: m[2].replace(/\\/g, ""), ok: !m[1], note: "" })); const e = /^\s+error: ['|]?-?(.*)/.exec(l); if (e && cur && !cur.ok) cur.note = e[1]; } return out; };
const unit = tap("tests/unit.test.mjs"), integ = tap("tests/integration.test.mjs"), pageUnit = tap("tests/page.test.mjs");
const rlsRun = sh("bash", ["tests/rls.sh"]), rls = fs.existsSync("test-results/rls.txt") ? fs.readFileSync("test-results/rls.txt", "utf8").trim().split("\n").map((l) => ({ name: l.slice(5), ok: l.startsWith("ok"), note: "" })) : [];
const er = sh("node", ["tests/e2e.mjs"]), e2e = JSON.parse(fs.readFileSync("test-results/e2e.json", "utf8")), ep = sh("node", ["tests/e2e.mjs", "--page"]), e2ePage = JSON.parse(fs.readFileSync("test-results/e2e-page.json", "utf8")), scan = sh("node", ["scripts/scan.mjs"]);
const all = [["Unit: rules and storage", unit], ["Integration: the real server over HTTP", integ], ["Database: PostgreSQL row-level security", rls], ["End to end: a real browser with the server", e2e], ["Single page: its parts compared with Node", pageUnit], ["Single page: index.html opened as a file in a real browser", e2ePage]], cell = (s) => String(s).replace(/\|/g, "\\|");
const total = all.flatMap((x) => x[1]), bad = total.filter((t) => !t.ok);
fs.writeFileSync("docs/TEST_REPORT.md", `# Test report

Written by \`npm run report\` from the results of the run, not by hand.

- **Run:** ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC
- **Machine:** ${os.type()} ${os.arch()}, Node ${process.versions.node}, ${ver("/usr/lib/postgresql/16/bin/postgres", ["--version"])}, Chromium through Playwright
- **Result: ${total.length - bad.length} of ${total.length} passed.** Remaining defects from these tests: ${bad.length || "none"}.
- **Type check:** ${tc.status === 0 ? "passed, with strict settings" : "failed"}. React's own types were not available, so component attributes are checked against a small stand-in (\`types/react.d.ts\`).
- **Code scan:** ${scan.stdout.trim()}

| Suite | Passed | Failed |
|---|---|---|
${all.map(([n, r]) => `| ${n} | ${r.filter((t) => t.ok).length} | ${r.filter((t) => !t.ok).length} |`).join("\n")}

## Not run

These need tools or access that this environment did not have. Do not read them as passed.

| Check | Why | Do this next |
|---|---|---|
| Dependency vulnerability audit | No access to the npm registry | \`npm install\` then \`npm audit\`. The running server needs no installed packages. React, zod and react-icons are bundled into it |
| axe-core accessibility scan | Package not available | Run axe on each page. The built-in checks here cover names, labels, headings, contrast, text size, target size and sideways scrolling, not the whole of WCAG |
| Screen reader test | Needs a person | Test the main workflows with NVDA on Windows |
| Firefox, Safari and real phones | Only Chromium was available | Test sign-in first, because it depends on browser key storage |
| Windows start file and Docker image | No Windows machine or Docker build here | Double-click \`start-windows.bat\`. Build the image once |
| Penetration test | Needs an independent tester | Required before real student data |

## Results

"As expected" means every assertion in the test held. The expected result is stated in the test case.
${all.map(([n, r]) => `\n### ${n}\n\n| Test case and expected result | Actual result | Pass | Remaining defect |\n|---|---|---|---|\n${r.map((t) => `| ${cell(t.name)} | ${t.ok ? "As expected" + (t.note ? ", " + cell(t.note) : "") : cell(t.note)} | ${t.ok ? "Yes" : "**No**"} | ${t.ok ? "None" : "Open"} |`).join("\n")}`).join("\n")}
`);
console.log(`${total.length - bad.length} of ${total.length} passed`); process.exit(bad.length || er.status || ep.status || rlsRun.status || tc.status ? 1 : 0);
