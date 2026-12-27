// Names that Node provides globally.
export { Buffer } from "./node-shims";
export const process = { env: { LOG: "off" } as Record<string, string | undefined>, argv: ["", "", "--demo"], versions: { node: "browser" }, stdout: { write() {} }, on() {}, exit(c: number) { throw new Error("EduCRM stopped: " + c); } };
const wrap = (f: any) => (...a: any[]) => { const id = f(...a); return { id, unref() {} }; };
export const setInterval = wrap(globalThis.setInterval.bind(globalThis)), setTimeout = wrap(globalThis.setTimeout.bind(globalThis));
