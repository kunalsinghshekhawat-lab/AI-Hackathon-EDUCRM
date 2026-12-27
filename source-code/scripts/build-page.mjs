// Makes index.html: the whole of EduCRM in one file that opens with a double-click. The server code is the
// same; only the Node features it needs (database, cryptography, http) are replaced by the ones in browser/.
import { build } from "esbuild"; import * as fs from "node:fs"; import { createHash } from "node:crypto";
const shim = Object.fromEntries(["crypto", "fs", "path", "net", "http", "https", "url"].map((m) => ["node:" + m, "./browser/node-shims.ts"]));
const one = async (o) => (await build({ bundle: true, minify: true, target: "es2020", write: false, legalComments: "eof", logLevel: "warning", ...o })).outputFiles[0].text;
const engine = await one({ entryPoints: ["browser/engine.ts"], format: "iife", globalName: "EduEngine", platform: "browser", alias: { ...shim, "node:sqlite": "./browser/sqlite.ts" }, inject: ["browser/globals.ts"], loader: { ".sql": "text" }, define: { "import.meta.url": '"page"' } });
const page = await one({ entryPoints: ["browser/page.tsx"], format: "iife", jsx: "automatic", define: { __PAGE__: "true", "process.env.NODE_ENV": '"production"' } });
let css = await one({ entryPoints: ["web/src/styles.css"], external: ["/fonts/*"] });
css = css.replace(/url\("?\/fonts\/([\w.-]+)"?\)/g, (_, f) => `url(data:font/woff;base64,${fs.readFileSync("web/public/fonts/" + f).toString("base64")})`);
const safe = (s) => s.replace(/<\/(script|style)/gi, "<\\/$1").replace(/<!--/g, "<\\!--"), js = safe(`"use strict";if(![].at)Array.prototype.at=String.prototype.at=function(n){n=Math.trunc(n)||0;return this[n<0?n+this.length:n]};function startEngine(){${engine};return EduEngine}\n${page}`), icon = "data:image/svg+xml;base64," + fs.readFileSync("web/public/icon.svg").toString("base64");
// The policy lets only this script run and blocks every network connection, so nothing typed here can be sent anywhere.
const csp = `default-src 'none'; script-src 'sha256-${createHash("sha256").update(js).digest("base64")}'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'`;
fs.writeFileSync("../index.html", `<!doctype html>
<!-- EduCRM. This file is built from server/, web/ and browser/ by "node scripts/build.mjs". Double-click it to open the app. -->
<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101c32"><meta name="description" content="EduCRM: one secure CRM for every admission channel. Demonstration with invented students."><link rel="icon" href="${icon}"><title>EduCRM</title><style>${css}</style></head><body><div id="root"><main><p class="muted">Opening EduCRM and preparing the sample data.</p><p class="late">Still waiting? This viewer cannot run web pages. Open the page from its web link in Chrome or Safari.</p></main></div><noscript>EduCRM needs JavaScript.</noscript><script>${js}</script></body></html>
`);
console.log(`Built ../index.html (${Math.round(fs.statSync("../index.html").size / 1024)} KB)`);
