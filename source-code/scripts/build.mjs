// Bundles the server and the two web pages into dist/. Nothing in dist/ needs node_modules at runtime.
import { build } from "esbuild";
import * as fs from "node:fs";
fs.rmSync("dist", { recursive: true, force: true });
await build({ entryPoints: ["server/src/index.ts"], outfile: "dist/server.mjs", bundle: true, platform: "node", target: "node22", format: "esm", loader: { ".sql": "text" }, logLevel: "warning" });
await build({ entryPoints: { app: "web/src/main.tsx", enquire: "web/src/enquire.tsx", styles: "web/src/styles.css" }, outdir: "dist/web", bundle: true, minify: true, target: "es2022", format: "esm", jsx: "automatic", external: ["/fonts/*"], define: { __PAGE__: "false", "process.env.NODE_ENV": '"production"' }, legalComments: "linked", logLevel: "warning" });
fs.cpSync("web/public", "dist/web", { recursive: true });
console.log("Built dist/");
if (!process.argv.includes("--server-only")) await import("./build-page.mjs");
