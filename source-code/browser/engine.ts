// Entry of the in-page server: the same server code as the server edition, answering calls from the page.
import "./restore";
import "../server/src/index";
import { files, handler, softKey, softSign } from "./node-shims"; import { current } from "./sqlite";
let cookie: string = (globalThis as any).__educrmSaved?.cookie ?? "";
export { softKey, softSign };
export const writes = () => current!.writes;
export const snapshot = () => ({ files: [...files], db: current!.dump(), cookie });
export function restore(s: any) { current!.load(s.db); cookie = s.cookie; }
export async function call(path: string, init: { method: string; headers: Record<string, string>; body?: string }) {
  const headers: Record<string, string> = { host: "page", "user-agent": navigator.userAgent, cookie }; for (const [k, v] of Object.entries(init.headers)) headers[k.toLowerCase()] = v;
  const body = init.body === undefined ? [] : [new TextEncoder().encode(init.body)], out: Record<string, any> = {}; let status = 200, text = "";
  const req = { url: path, method: init.method, headers, socket: { remoteAddress: "127.0.0.1" }, async *[Symbol.asyncIterator]() { yield* body; } };
  const res = { headersSent: false, get statusCode() { return status; }, setHeader(k: string, v: any) { out[k.toLowerCase()] = v; }, writeHead(s: number, h: any = {}) { status = s; Object.assign(out, h); this.headersSent = true; }, end(b = "") { text = String(b); } };
  await handler!(req, res);
  const set = out["set-cookie"]; if (set) { const m = /^(educrm_session=[^;]*)/.exec(String(set)); cookie = m && !/Max-Age=0/i.test(String(set)) ? m[1]! : ""; }
  return { ok: status < 300, status, json: async () => JSON.parse(text) };
}
