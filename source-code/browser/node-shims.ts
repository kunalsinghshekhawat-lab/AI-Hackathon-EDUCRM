// Browser stand-ins for the few Node features the server uses. Checked against Node in tests/browser-shims.test.mjs.
import hash from "hash.js";
export class Buffer extends Uint8Array {
  static from(v: any, enc?: any): any {
    if (typeof v !== "string") { const b = new Buffer(v.byteLength ?? v.length); b.set(v instanceof ArrayBuffer ? new Uint8Array(v) : v); return b; }
    if (enc === "hex") return Buffer.from((v.match(/../g) ?? []).map((x) => parseInt(x, 16)));
    if (enc === "base64" || enc === "base64url") return Buffer.from(Array.from(atob(v.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)));
    return Buffer.from(new TextEncoder().encode(v));
  }
  static alloc(n: number) { return new Buffer(n); }
  static concat(l: Uint8Array[]) { const o = new Buffer(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; }
  override toString(enc?: string): string {
    if (enc === "hex") return Array.from(this, (b) => b.toString(16).padStart(2, "0")).join("");
    if (enc === "base64" || enc === "base64url") { let s = ""; for (let i = 0; i < this.length; i++) s += String.fromCharCode(this[i]!); s = btoa(s); return enc === "base64" ? s : s.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
    return new TextDecoder().decode(this);
  }
  writeBigUInt64BE(v: bigint) { new DataView(this.buffer, this.byteOffset).setBigUint64(0, v); }
  readUInt32BE(o: number) { return new DataView(this.buffer, this.byteOffset).getUint32(o); }
}
const bytes = (v: any) => (typeof v === "string" ? Buffer.from(v) : v) as Uint8Array;
const H: any = { sha256: (hash as any).sha256, sha1: (hash as any).sha1 };
class Dig { constructor(private h: any) {} update(v: any) { this.h.update(Array.from(bytes(v))); return this; } digest(e?: string): any { const b = Buffer.from(this.h.digest()); return e ? b.toString(e) : b; } }
export const createHash = (a: string) => new Dig(H[a]());
export const createHmac = (a: string, k: any) => new Dig((hash as any).hmac(H[a], Array.from(bytes(k))));
const mac = (k: any, m: any) => createHmac("sha256", k).update(m).digest() as Buffer;
export function hkdfSync(_a: string, key: any, salt: any, info: any, len: number) { const prk = mac(salt, key); let t = new Buffer(0), o = new Buffer(0); for (let i = 1; o.length < len; i++) { t = mac(prk, Buffer.concat([t, bytes(info), Buffer.from([i])])); o = Buffer.concat([o, t]); } return o.slice(0, len); }
export const randomBytes = (n: number) => crypto.getRandomValues(new Buffer(n) as any) as unknown as Buffer;
export const randomInt = (a: number, b: number) => a + Math.floor((crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32) * (b - a));
export const randomUUID = () => { const b = randomBytes(16); b[6] = (b[6]! & 15) | 64; b[8] = (b[8]! & 63) | 128; const h = b.toString("hex"); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };
export const timingSafeEqual = (a: Uint8Array, b: Uint8Array) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a[i]! ^ b[i]!; return d === 0; };
// The server edition uses scrypt. A web page would freeze on it, so this copy uses a short salted hash:
// its only passwords are the shared demo password, which the sign-in page already shows.
export function scryptSync(p: string, salt: any, len: number) { let x = mac(salt, p); for (let i = 0; i < 100; i++) x = mac(salt, x); return Buffer.concat([x, mac(x, salt)]).slice(0, len); }

// ---------- AES-256-GCM ----------
const S = new Uint8Array(256); { let p = 1, q = 1; do { p = p ^ ((p << 1) & 255) ^ (p & 128 ? 27 : 0); q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; const x = q ^ ((q << 1) | (q >> 7)) ^ ((q << 2) | (q >> 6)) ^ ((q << 3) | (q >> 5)) ^ ((q << 4) | (q >> 4)); S[p] = (x ^ 99) & 255; } while (p !== 1); S[0] = 99; }
const x2 = (b: number) => ((b << 1) ^ (b & 128 ? 27 : 0)) & 255;
function expand(k: Uint8Array) { const w = new Uint8Array(240); w.set(k); let rc = 1; for (let i = 32; i < 240; i += 4) { let t = [w[i - 4]!, w[i - 3]!, w[i - 2]!, w[i - 1]!]; if (i % 32 === 0) { t = [S[t[1]!]! ^ rc, S[t[2]!]!, S[t[3]!]!, S[t[0]!]!]; rc = x2(rc); } else if (i % 32 === 16) t = t.map((b) => S[b]!); for (let j = 0; j < 4; j++) w[i + j] = w[i - 32 + j]! ^ t[j]!; } return w; }
function block(w: Uint8Array, inp: Uint8Array) { let s = inp.map((b, i) => b ^ w[i]!); for (let r = 1; r <= 14; r++) { const t = new Uint8Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) t[c * 4 + i] = S[s[((c + i) % 4) * 4 + i]!]!; if (r < 14) for (let c = 0; c < 16; c += 4) { const [a, b, d, e] = [t[c]!, t[c + 1]!, t[c + 2]!, t[c + 3]!], u = a ^ b ^ d ^ e; t[c] = a ^ u ^ x2(a ^ b); t[c + 1] = b ^ u ^ x2(b ^ d); t[c + 2] = d ^ u ^ x2(d ^ e); t[c + 3] = e ^ u ^ x2(e ^ a); } s = t.map((b, i) => b ^ w[r * 16 + i]!); } return s; }
const big = (b: Uint8Array) => BigInt("0x" + (Buffer.from(b).toString("hex") || "0")), un = (n: bigint, l = 16) => Buffer.from(n.toString(16).padStart(l * 2, "0"), "hex") as Buffer;
const POLY = 0xe1n << 120n, mul = (x: bigint, y: bigint) => { let z = 0n; for (let i = 127n; i >= 0n; i--) { if ((x >> i) & 1n) z ^= y; y = y & 1n ? (y >> 1n) ^ POLY : y >> 1n; } return z; };
function gcm(key: Uint8Array, iv: Uint8Array, data: Uint8Array, cipher: (o: Uint8Array) => Uint8Array) {
  const w = expand(key), ctr = (n: number) => block(w, Buffer.concat([iv, Buffer.from([n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255])])), out = new Buffer(data.length); for (let i = 0; i < data.length; i += 16) { const k = ctr(2 + i / 16); for (let j = 0; j < 16 && i + j < data.length; j++) out[i + j] = data[i + j]! ^ k[j]!; }
  const c = cipher(out), h = big(block(w, new Uint8Array(16))); let y = 0n; for (let i = 0; i < c.length; i += 16) { const b = new Uint8Array(16); b.set(c.subarray(i, i + 16)); y = mul(y ^ big(b), h); } y = mul(y ^ BigInt(c.length * 8), h); return { out, tag: un(y ^ big(ctr(1))) };
}
export function createCipheriv(_a: string, key: Uint8Array, iv: Uint8Array) { let tag: Buffer; return { update: (t: string) => { const r = gcm(key, iv, Buffer.from(t), (o) => o); tag = r.tag; return r.out; }, final: () => new Buffer(0), getAuthTag: () => tag }; }
export function createDecipheriv(_a: string, key: Uint8Array, iv: Uint8Array) { let want: Uint8Array, ok = false; return { setAuthTag: (t: Uint8Array) => { want = t; }, update: (d: Uint8Array) => { const r = gcm(key, iv, d, () => d); ok = timingSafeEqual(r.tag, want); return ok ? r.out.toString("utf8") : ""; }, final: () => { if (!ok) throw new Error("Unsupported state or unable to authenticate data"); return ""; } }; }

// ---------- ECDSA P-256 signature check ----------
const P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffffn, Nq = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n, Bc = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn, G: Pt = [0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296n, 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5n];
type Pt = [bigint, bigint] | null; const mod = (a: bigint, m = P) => ((a % m) + m) % m;
const inv = (a: bigint, m: bigint) => { let [x, y, u, v] = [mod(a, m), m, 1n, 0n]; while (x > 1n) { const q = y / x; [x, y] = [y - q * x, x]; [u, v] = [v - q * u, u]; } return mod(u, m); };
const add = (a: Pt, b: Pt): Pt => { if (!a) return b; if (!b) return a; if (a[0] === b[0] && mod(a[1] + b[1]) === 0n) return null; const l = a[0] === b[0] ? mod((3n * a[0] * a[0] - 3n) * inv(2n * a[1], P)) : mod((b[1] - a[1]) * inv(b[0] - a[0], P)), x = mod(l * l - a[0] - b[0]); return [x, mod(l * (a[0] - x) - a[1])]; };
const times = (k: bigint, p: Pt) => { let r: Pt = null; for (; k > 0n; k >>= 1n) { if (k & 1n) r = add(r, p); p = add(p, p); } return r; };
export function createPublicKey({ key }: any): Pt { const x = Buffer.from(key.x, "base64url"), y = Buffer.from(key.y, "base64url"), a = big(x), b = big(y); if (x.length !== 32 || y.length !== 32 || mod(b * b - a * a * a + 3n * a - Bc) !== 0n) throw new Error("Invalid key"); return [a, b]; }
export function verify(_a: string, data: Uint8Array, { key }: any, sig: Uint8Array) { if (sig.length !== 64) return false; const r = big(sig.subarray(0, 32)), s = big(sig.subarray(32)); if (r <= 0n || s <= 0n || r >= Nq || s >= Nq) return false; const w = inv(s, Nq), z = big(createHash("sha256").update(data).digest()), q = add(times(mod(z * w, Nq), G), times(mod(r * w, Nq), key)); return !!q && mod(q[0], Nq) === r; }

// Phones switch the browser's own key store off for files opened from a chat or download app. The web page then
// makes its demo key here. Unlike the real one, this key is ordinary page data and could be copied.
const b64 = (n: bigint) => un(n, 32).toString("base64url");
const scalar = () => mod(big(randomBytes(40)), Nq - 1n) + 1n;
export function softKey() { const d = scalar(), [x, y] = times(d, G)!; return { key: d.toString(16).padStart(64, "0"), jwk: { kty: "EC", crv: "P-256", x: b64(x), y: b64(y) } }; }
export function softSign(key: string, data: Uint8Array) { const z = big(createHash("sha256").update(data).digest()); for (;;) { const k = scalar(), r = mod(times(k, G)![0], Nq), s = mod(inv(k, Nq) * (z + r * BigInt("0x" + key)), Nq); if (r && s) return Buffer.concat([un(r, 32), un(s, 32)]); } }

// ---------- files, paths, addresses ----------
export const files = new Map<string, string>();
export const existsSync = (f: string) => files.has(f), readFileSync = (f: string) => files.get(f)!, writeFileSync = (f: string, v: string) => void files.set(f, v), rmSync = (f: string) => void files.delete(f), mkdirSync = () => {}, statSync = () => ({ isFile: () => false }), createReadStream = () => ({ pipe() {} });
export const join = (...p: string[]) => p.join("/"), resolve = (p: string) => p, normalize = (p: string) => p, dirname = (p: string) => p, extname = (p: string) => /\.\w+$/.exec(p)?.[0] ?? "", sep = "/", fileURLToPath = (u: string) => u;
export const isIP = (s: string) => (/^(\d{1,3})(\.\d{1,3}){3}$/.test(s) && s.split(".").every((x) => +x < 256) ? 4 : /^[0-9a-f:]+$/i.test(s) && s.includes(":") && (s.match(/::/g) ?? []).length < 2 && s.split(":").length <= 8 && (s.includes("::") || s.split(":").length === 8) ? 6 : 0);
const ip = (s: string) => { if (isIP(s) === 4) return s.split(".").reduce((n, x) => n * 256n + BigInt(x), 0n); const [a, b] = s.split("::"), l = a ? a.split(":") : [], r = b ? b.split(":") : []; return [...l, ...Array(s.includes("::") ? 8 - l.length - r.length : 0).fill("0"), ...r].reduce((n, x) => n * 65536n + BigInt("0x" + x), 0n); };
export class BlockList { l: [bigint, number, string][] = []; addSubnet(a: string, n: number, f: string) { this.l.push([ip(a), n, f]); } check(a: string, f: string) { const v = ip(a), w = f === "ipv4" ? 32 : 128; return this.l.some(([b, n, g]) => g === f && v >> BigInt(w - n) === b >> BigInt(w - n)); } }

// ---------- http: hands the server's own request handler to the page ----------
export let handler: ((q: any, r: any) => Promise<void>) | null = null;
export const createServer = (h: any, h2?: any) => { handler = h2 ?? h; return { on() {}, listen() {}, close() {} }; };
