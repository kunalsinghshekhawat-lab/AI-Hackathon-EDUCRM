// A small in-memory SQL engine with the same calls as node:sqlite. It understands the SQL that EduCRM
// uses, so the single-file web page can run the server code unchanged. Not a general database.
import schema from "../server/db/001_init.sql";
type Row = Record<string, any>; type Fn = (c: Ctx) => any;
interface Ctx { r: Record<string, Row | null>; p: any[]; up: Ctx | null; group?: Ctx[] }
interface Scope { t: { a: string; cols: Set<string> }[]; up: Scope | null; agg?: { n: number; ext: { fn: Fn; max: boolean } | null } }
interface Table { name: string; cols: string[]; def: Row; rows: Row[]; uniq: { c: string[]; w?: (r: Row) => boolean }[]; auto?: string; seq: number; idx: Map<string, Map<any, Set<Row>>>; block: Record<string, string> }

// ---------- words ----------
type Tok = { k: "id" | "str" | "num" | "op" | "p"; v: any };
function lex(s: string): Tok[] {
  const out: Tok[] = [], re = /\s+|--[^\n]*|'((?:[^']|'')*)'|(\d+(?:\.\d+)?)|([A-Za-z_][\w]*)|(<=|>=|<>|!=|\|\||[-+*/(),.=<>?;])/gy; let m: RegExpExecArray | null, i = 0;
  while (i < s.length) { re.lastIndex = i; m = re.exec(s); if (!m) throw new Error("SQL: cannot read near " + s.slice(i, i + 30)); i = re.lastIndex; if (m[1] !== undefined) out.push({ k: "str", v: m[1].replace(/''/g, "'") }); else if (m[2]) out.push({ k: "num", v: Number(m[2]) }); else if (m[3]) out.push({ k: "id", v: m[3] }); else if (m[4]) out.push({ k: m[4] === "?" ? "p" : "op", v: m[4] }); }
  return out;
}
const RES = new Set("SELECT FROM WHERE AND OR NOT IN IS NULL AS ON JOIN LEFT ORDER BY GROUP LIMIT OFFSET CASE WHEN THEN ELSE END LIKE ESCAPE EXISTS DISTINCT ASC DESC COLLATE SET VALUES RETURNING CONFLICT DO UPDATE".split(" "));

class Parser {
  i = 0; n = 0; constructor(public t: Tok[]) {}
  is(w: string, o = 0) { const x = this.t[this.i + o]; return !!x && (x.k === "id" ? x.v.toUpperCase() === w : x.k === "op" && x.v === w); }
  eat(...w: string[]) { if (!w.every((x, k) => this.is(x, k))) return false; this.i += w.length; return true; }
  need(w: string) { if (!this.eat(w)) throw new Error(`SQL: expected ${w} at ${this.t.slice(this.i, this.i + 5).map((x) => x.v).join(" ")}`); }
  name(): string { const x = this.t[this.i++]; if (x?.k !== "id") throw new Error("SQL: expected a name, found " + x?.v); return x.v; }
  list<T>(f: () => T): T[] { const o = [f()]; while (this.eat(",")) o.push(f()); return o; }
  expr(): any { let a = this.and(); while (this.eat("OR")) a = { k: "or", a, b: this.and() }; return a; }
  and(): any { let a = this.not(); while (this.eat("AND")) a = { k: "and", a, b: this.not() }; return a; }
  not(): any { return this.is("NOT") && !this.is("EXISTS", 1) ? (this.i++, { k: "not", a: this.not() }) : this.cmp(); }
  cmp(): any {
    let a = this.add();
    for (;;) {
      if (this.eat("IS")) { const no = this.eat("NOT"); this.need("NULL"); a = { k: "null", a, no }; continue; }
      const no = this.is("NOT") && (this.is("IN", 1) || this.is("LIKE", 1)); if (no) this.i++;
      if (this.eat("IN")) { this.need("("); const x = this.is("SELECT") ? { k: "insel", a, q: this.select(), no } : { k: "in", a, l: this.list(() => this.expr()), no }; this.need(")"); a = x; continue; }
      if (this.eat("LIKE")) { const b = this.add(); let e = null; if (this.eat("ESCAPE")) e = this.add(); a = { k: "like", a, b, e, no }; continue; }
      const op = ["=", "<>", "!=", "<=", ">=", "<", ">"].find((o) => this.is(o)); if (!op) return a; this.i++; a = { k: "cmp", op, a, b: this.add() };
    }
  }
  add(): any { let a = this.mul(); for (;;) { const o = ["+", "-", "||"].find((x) => this.is(x)); if (!o) return a; this.i++; a = { k: "bin", o, a, b: this.mul() }; } }
  mul(): any { let a = this.un(); for (;;) { const o = ["*", "/"].find((x) => this.is(x)); if (!o) return a; this.i++; a = { k: "bin", o, a, b: this.un() }; } }
  un(): any { if (this.eat("-")) return { k: "bin", o: "-", a: { k: "lit", v: 0 }, b: this.un() }; let a = this.prim(); if (this.eat("COLLATE")) { this.name(); a = { k: "nocase", a }; } return a; }
  prim(): any {
    const x = this.t[this.i]; if (!x) throw new Error("SQL: unexpected end");
    if (x.k === "p") { this.i++; return { k: "param", n: this.n++ }; } if (x.k === "str" || x.k === "num") { this.i++; return { k: "lit", v: x.v }; }
    if (this.eat("(")) { if (this.is("SELECT")) { const q = this.select(); this.need(")"); return { k: "sub", q }; } const e = this.expr(); this.need(")"); return e; }
    if (this.eat("NULL")) return { k: "lit", v: null };
    if (this.is("NOT") || this.is("EXISTS")) { const no = this.eat("NOT"); this.need("EXISTS"); this.need("("); const q = this.select(); this.need(")"); return { k: "exists", q, no }; }
    if (this.eat("CASE")) { const on = this.is("WHEN") ? null : this.expr(), w: any[] = []; while (this.eat("WHEN")) { const c = this.expr(); this.need("THEN"); w.push([c, this.expr()]); } const e = this.eat("ELSE") ? this.expr() : { k: "lit", v: null }; this.need("END"); return { k: "case", on, w, e }; }
    const n = this.name();
    if (this.eat("(")) { if (this.eat("*")) { this.need(")"); return { k: "fn", f: "COUNT", star: true, args: [] }; } const d = this.eat("DISTINCT"), args = this.is(")") ? [] : this.list(() => this.expr()); this.need(")"); return { k: "fn", f: n.toUpperCase(), d, args }; }
    if (this.eat(".")) { if (this.eat("*")) return { k: "all", t: n }; return { k: "col", t: n, c: this.name() }; }
    return { k: "col", c: n };
  }
  items() { return this.list(() => { if (this.eat("*")) return { e: { k: "all" }, as: "*" }; const e = this.expr(); let as: string | undefined; if (this.eat("AS")) as = this.name(); else if (this.t[this.i]?.k === "id" && !RES.has(this.t[this.i]!.v.toUpperCase())) as = this.name(); return { e, as: as ?? e.c ?? "expr" }; }); }
  src() { const t = this.name(); let a = t; if (this.eat("AS")) a = this.name(); else if (this.t[this.i]?.k === "id" && !RES.has(this.t[this.i]!.v.toUpperCase())) a = this.name(); return { t, a }; }
  select(): any {
    this.need("SELECT"); const q: any = { d: this.eat("DISTINCT"), items: this.items(), from: [], where: null, group: null, order: [], limit: null, offset: null };
    if (this.eat("FROM")) { q.from.push({ ...this.src(), on: null, left: false }); for (;;) { const left = this.eat("LEFT", "JOIN"); if (!left && !this.eat("JOIN")) break; const s = this.src(); this.need("ON"); q.from.push({ ...s, on: this.expr(), left }); } }
    if (this.eat("WHERE")) q.where = this.expr(); if (this.eat("GROUP", "BY")) q.group = this.list(() => this.expr());
    if (this.eat("ORDER", "BY")) q.order = this.list(() => { const e = this.expr(), desc = this.eat("DESC"); if (!desc) this.eat("ASC"); return { e, desc }; });
    if (this.eat("LIMIT")) { q.limit = this.expr(); if (this.eat("OFFSET")) q.offset = this.expr(); } return q;
  }
}

// ---------- values ----------
const rank = (v: any) => (v === null ? 0 : typeof v === "number" ? 1 : 2);
const order = (a: any, b: any) => { const x = rank(a), y = rank(b); return x !== y ? x - y : a < b ? -1 : a > b ? 1 : 0; };
const truth = (v: any) => (v === null ? null : typeof v === "number" ? v !== 0 : Number(v) !== 0);
const norm = (v: any) => (v === undefined ? null : typeof v === "boolean" ? Number(v) : v);
const AGG = new Set(["COUNT", "SUM", "GROUP_CONCAT"]), isAgg = (e: any) => e.k === "fn" && (AGG.has(e.f) || ((e.f === "MAX" || e.f === "MIN") && e.args.length === 1));
const hasAgg = (e: any): boolean => { if (!e || typeof e !== "object") return false; if (Array.isArray(e)) return e.some(hasAgg); if (e.k && isAgg(e)) return true; if (e.k === "sub" || e.k === "exists") return false; return Object.entries(e).some(([k, v]) => k !== "q" && hasAgg(v)); };
const likeRe = (p: string, esc: string | null) => { let o = ""; for (let i = 0; i < p.length; i++) { let c = p[i]!; if (esc && c === esc) { c = p[++i] ?? ""; o += c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); } else o += c === "%" ? "[\\s\\S]*" : c === "_" ? "[\\s\\S]" : c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); } return new RegExp("^" + o + "$", "i"); };
const conj = (e: any): any[] => (!e ? [] : e.k === "and" ? [...conj(e.a), ...conj(e.b)] : [e]);

export class DatabaseSync {
  tables = new Map<string, Table>(); undo: (() => void)[] | null = null; writes = 0; constructor(_f?: string) { current = this; const saved = (globalThis as any).__educrmSaved; if (saved) { this.exec(schema); this.load(saved.db); } }
  close() {}
  private T(n: string) { const t = this.tables.get(n); if (!t) throw new Error("no such table: " + n); return t; }
  // ---------- expressions become functions once, then run many times ----------
  private col(e: any, s: Scope): { depth: number; a: string } {
    let d = 0; for (let x: Scope | null = s; x; x = x.up, d++) { const h = x.t.filter((t) => (e.t ? t.a === e.t : true) && t.cols.has(e.c)); if (h.length) return { depth: d, a: h[0]!.a }; } throw new Error(`no such column: ${e.t ? e.t + "." : ""}${e.c}`);
  }
  private c(e: any, s: Scope): Fn {
    switch (e.k) {
      case "lit": return () => e.v; case "param": return (c) => norm(c.p[e.n]);
      case "col": { const { depth, a } = this.col(e, s), k = e.c; if (!depth) return (c) => c.r[a]?.[k] ?? null; return (c) => { let x = c; for (let i = 0; i < depth; i++) x = x.up!; return x.r[a]?.[k] ?? null; }; }
      case "nocase": { const a = this.c(e.a, s); return (c) => { const v = a(c); return typeof v === "string" ? v.toLowerCase() : v; }; }
      case "and": { const a = this.c(e.a, s), b = this.c(e.b, s); return (c) => { const x = truth(a(c)); if (x === false) return 0; const y = truth(b(c)); return y === false ? 0 : x === null || y === null ? null : 1; }; }
      case "or": { const a = this.c(e.a, s), b = this.c(e.b, s); return (c) => { const x = truth(a(c)); if (x) return 1; const y = truth(b(c)); return y ? 1 : x === null || y === null ? null : 0; }; }
      case "not": { const a = this.c(e.a, s); return (c) => { const x = truth(a(c)); return x === null ? null : Number(!x); }; }
      case "null": { const a = this.c(e.a, s); return (c) => Number((a(c) === null) !== e.no); }
      case "cmp": { const a = this.c(e.a, s), b = this.c(e.b, s), o = e.op; return (c) => { const x = a(c), y = b(c); if (x === null || y === null) return null; const r = order(x, y); return Number(o === "=" ? r === 0 : o === "<" ? r < 0 : o === ">" ? r > 0 : o === "<=" ? r <= 0 : o === ">=" ? r >= 0 : r !== 0); }; }
      case "bin": { const a = this.c(e.a, s), b = this.c(e.b, s), o = e.o; return (c) => { const x = a(c), y = b(c); if (x === null || y === null) return null; if (o === "||") return String(x) + y; const p = Number(x), q = Number(y); return o === "+" ? p + q : o === "-" ? p - q : o === "*" ? p * q : q === 0 ? null : p / q; }; }
      case "like": { const a = this.c(e.a, s), b = this.c(e.b, s), x = e.e && this.c(e.e, s); let last = "", re: RegExp; return (c) => { const v = a(c), p = b(c); if (v === null || p === null) return null; if (p !== last || !re) { last = p; re = likeRe(String(p), x ? x(c) : null); } return Number(re.test(String(v)) !== e.no); }; }
      case "in": { const a = this.c(e.a, s), l = e.l.map((y: any) => this.c(y, s)); return (c) => { const v = a(c); if (v === null) return null; return Number(l.some((f: Fn) => f(c) === v) !== e.no); }; }
      case "insel": { const a = this.c(e.a, s), q = this.query(e.q, s); return (c) => { const v = a(c); if (v === null) return null; return Number(q(c.p, c).some((r) => Object.values(r)[0] === v) !== e.no); }; }
      case "sub": { const q = this.query(e.q, s); return (c) => { const r = q(c.p, c)[0]; return r ? (Object.values(r)[0] ?? null) : null; }; }
      case "exists": { const q = this.query({ ...e.q, items: [{ e: { k: "lit", v: 1 }, as: "x" }], limit: { k: "lit", v: 1 } }, s); return (c) => Number(q(c.p, c).length > 0 !== e.no); }
      case "case": { const on = e.on && this.c(e.on, s), w = e.w.map(([a, b]: any) => [this.c(a, s), this.c(b, s)]), z = this.c(e.e, s); return (c) => { const v = on ? on(c) : null; for (const [a, b] of w) if (on ? v !== null && a(c) === v : truth(a(c))) return b(c); return z(c); }; }
      case "fn": return this.fn(e, s);
    }
    throw new Error("SQL: unsupported " + e.k);
  }
  private fn(e: any, s: Scope): Fn {
    const a = e.args.map((x: any) => this.c(x, s)) as Fn[];
    if (isAgg(e)) {
      if (s.agg) { s.agg.n++; if (e.f === "MAX" || e.f === "MIN") s.agg.ext = { fn: a[0]!, max: e.f === "MAX" }; }
      return (c) => { let v = e.star ? c.group! : c.group!.map((g) => a[0]!(g)).filter((x) => x !== null); if (e.d) v = [...new Set(v as any[])]; if (e.f === "COUNT") return v.length; if (!v.length) return null; if (e.f === "SUM") return (v as number[]).reduce((x, y) => x + y, 0); if (e.f === "GROUP_CONCAT") return v.join(","); return (v as any[]).reduce((x, y) => ((order(y, x) > 0) === (e.f === "MAX") ? y : x)); };
    }
    switch (e.f) {
      case "COALESCE": return (c) => { for (const f of a) { const v = f(c); if (v !== null) return v; } return null; };
      case "MAX": case "MIN": return (c) => { const v = a.map((f) => f(c)); return v.includes(null) ? null : v.reduce((x, y) => ((order(y, x) > 0) === (e.f === "MAX") ? y : x)); };
      case "SUBSTR": return (c) => { const v = a[0]!(c); return v === null ? null : String(v).substr(a[1]!(c) - 1, a[2]!(c)); };
      case "JSON_OBJECT": return (c) => { const o: Row = {}; for (let i = 0; i < a.length; i += 2) o[a[i]!(c)] = a[i + 1]!(c); return JSON.stringify(o); };
    }
    throw new Error("SQL: unsupported function " + e.f);
  }
  private uses(e: any, s: Scope, later: Set<string>): boolean { // does e read any of these tables?
    if (!e || typeof e !== "object") return false; if (Array.isArray(e)) return e.some((x) => this.uses(x, s, later));
    if (e.k === "sub" || e.k === "exists" || e.k === "insel") return true; if (e.k === "col") { const r = this.col(e, s); return r.depth === 0 && later.has(r.a); } return Object.values(e).some((v) => this.uses(v, s, later));
  }
  private look(t: Table, col: string, v: any): Iterable<Row> { let m = t.idx.get(col); if (!m) { m = new Map(); for (const r of t.rows) { const k = r[col]; let x = m.get(k); if (!x) m.set(k, (x = new Set())); x.add(r); } t.idx.set(col, m); } return m.get(v) ?? []; }
  private query(q: any, up: Scope | null): (p: any[], up: Ctx | null) => Row[] {
    const src = q.from.map((f: any) => ({ ...f, T: this.T(f.t) })), s: Scope = { t: src.map((f: any) => ({ a: f.a, cols: new Set(f.T.cols) })), up, agg: { n: 0, ext: null } }, where = q.where && this.c(q.where, s);
    // For each table, look for "column = something already known" so it can be fetched by index.
    const plan = src.map((f: any, i: number) => { const later = new Set<string>(src.slice(i).map((x: any) => x.a)); let key: { c: string; f: Fn } | null = null; for (const x of [...conj(f.on), ...(f.left ? [] : conj(q.where))]) { if (key || x.k !== "cmp" || x.op !== "=") continue; for (const [m, o] of [[x.a, x.b], [x.b, x.a]]) if (!key && m.k === "col") { const r = this.col(m, s); if (r.depth === 0 && r.a === f.a && !this.uses(o, s, later)) key = { c: m.c, f: this.c(o, s) }; } } return { a: f.a, T: f.T as Table, left: f.left, on: f.on && this.c(f.on, s), key }; });
    const items: { as: string; f?: Fn; all?: { a: string; cols: string[] }[] }[] = q.items.map((it: any) => (it.e.k === "all" ? { as: "*", all: src.filter((f: any) => !it.e.t || f.a === it.e.t).map((f: any) => ({ a: f.a, cols: f.T.cols })) } : { as: it.as, f: this.c(it.e, s) }));
    const grouped = !!q.group || q.items.some((i: any) => hasAgg(i.e)), group = q.group?.map((g: any) => this.c(g, s)), ext = s.agg!.ext;
    const ord = q.order.map((o: any) => { const n = o.e.k === "col" && !o.e.t && q.items.find((i: any) => i.as === o.e.c && i.e.k !== "all"); return { f: n ? this.c(n.e, s) : this.c(o.e, s), d: o.desc ? -1 : 1 }; }), lim = q.limit && this.c(q.limit, s), off = q.offset && this.c(q.offset, s);
    return (p, u) => {
      let rows: Ctx[] = []; const c: Ctx = { r: {}, p, up: u }, stop = lim && !ord.length && !grouped && !off && !q.d ? lim(c) : Infinity;
      const walk = (i: number) => { if (rows.length >= stop) return; if (i === plan.length) { if (!where || truth(where(c))) rows.push({ r: { ...c.r }, p, up: u }); return; } const f = plan[i]!; let hit = false; const k = f.key ? f.key.f(c) : undefined; for (const r of f.key ? (k === null ? [] : this.look(f.T, f.key.c, k)) : f.T.rows) { c.r[f.a] = r; if (f.on && !truth(f.on(c))) continue; hit = true; walk(i + 1); if (rows.length >= stop) return; } if (f.left && !hit) { c.r[f.a] = null; walk(i + 1); } };
      walk(0);
      if (grouped) { const g = new Map<string, Ctx[]>(); for (const x of rows) { const k = group ? JSON.stringify(group.map((f: Fn) => f(x))) : ""; const l = g.get(k); l ? l.push(x) : g.set(k, [x]); } if (!group && !g.size) g.set("", []); rows = [...g.values()].map((l) => { let base = l[0] ?? { r: {}, p, up: u }; if (ext && l.length) for (const x of l) { const r = order(ext.fn(x), ext.fn(base)); if (ext.max ? r > 0 : r < 0) base = x; } return { ...base, group: l }; }); }
      if (ord.length) { const k = rows.map((x) => ({ x, v: ord.map((o: any) => o.f(x)) })); k.sort((a, b) => { for (let i = 0; i < ord.length; i++) { const r = order(a.v[i], b.v[i]); if (r) return r * ord[i].d; } return 0; }); rows = k.map((z) => z.x); }
      let out = q.d ? rows : rows.slice(off ? off(c) : 0, lim ? (off ? off(c) : 0) + lim(c) : undefined);
      let res = out.map((x) => { const o: Row = {}; for (const it of items) if (it.all) for (const t of it.all) for (const n of t.cols) o[n] = x.r[t.a]?.[n] ?? null; else o[it.as] = it.f!(x); return o; });
      if (q.d) { const seen = new Set<string>(); res = res.filter((r) => { const k = JSON.stringify(r); return seen.has(k) ? false : (seen.add(k), true); }); if (lim) res = res.slice(0, lim(c)); }
      return res;
    };
  }
  // ---------- changes, each with its undo ----------
  private put(t: Table, r: Row) { t.rows.push(r); for (const [c, m] of t.idx) { let x = m.get(r[c]); if (!x) m.set(r[c], (x = new Set())); x.add(r); } this.writes++; this.undo?.push(() => { t.rows.splice(t.rows.indexOf(r), 1); t.idx.clear(); }); }
  private set(t: Table, r: Row, v: Row) { const old: Row = {}; for (const k of Object.keys(v)) if (r[k] !== v[k]) { old[k] = r[k]; const m = t.idx.get(k); if (m) { m.get(r[k])?.delete(r); let x = m.get(v[k]); if (!x) m.set(v[k], (x = new Set())); x.add(r); } r[k] = v[k]; } this.writes++; this.undo?.push(() => { Object.assign(r, old); t.idx.clear(); }); }
  private clash(t: Table, r: Row, self?: Row) { for (const u of t.uniq) { if (u.c.some((c) => r[c] === null) || (u.w && !u.w(r))) continue; for (const x of this.look(t, u.c[0]!, r[u.c[0]!])) if (x !== self && u.c.every((c) => x[c] === r[c]) && (!u.w || u.w(x))) return { row: x, cols: u.c }; } return null; }
  prepare(sql: string) {
    const p = new Parser(lex(sql)); let run: (a: any[]) => { rows: Row[]; changes: number };
    const one = (t: Table, a: string, extra: { a: string; cols: Set<string> }[] = []): Scope => ({ t: [{ a, cols: new Set(t.cols) }, ...extra], up: null }), ret = (t: Table, a: string) => { if (!p.eat("RETURNING")) return null; const it = p.items(), s = one(t, a), f = it.map((x: any) => (x.e.k === "all" ? null : this.c(x.e, s))); return (r: Row, args: any[]) => { const o: Row = {}; it.forEach((x: any, i: number) => (f[i] ? (o[x.as] = f[i]!({ r: { [a]: r }, p: args, up: null })) : Object.assign(o, r))); return o; }; };
    if (p.is("SELECT")) { const q = this.query(p.select(), null); run = (a) => ({ rows: q(a, null), changes: 0 }); }
    else if (p.eat("INSERT")) {
      const ignore = p.eat("OR", "IGNORE"); p.need("INTO"); const t = this.T(p.name()); let cols = t.cols; if (p.eat("(")) { cols = p.list(() => p.name()); p.need(")"); } p.need("VALUES"); p.need("("); const empty: Scope = { t: [], up: null }, vals = p.list(() => p.expr()).map((e) => this.c(e, empty)); p.need(")");
      let up: { c: string; f: Fn }[] | null = null; if (p.eat("ON", "CONFLICT")) { p.need("("); p.list(() => p.name()); p.need(")"); p.need("DO"); p.need("UPDATE"); p.need("SET"); const s = one(t, t.name, [{ a: "excluded", cols: new Set(t.cols) }]); up = p.list(() => { const c = p.name(); p.need("="); return { c, f: this.c(p.expr(), s) }; }); }
      const R = ret(t, t.name);
      run = (a) => { const r: Row = { ...t.def }; cols.forEach((c, i) => (r[c] = norm(vals[i]!({ r: {}, p: a, up: null })))); if (t.auto && r[t.auto] === null) r[t.auto] = t.seq + 1; const x = this.clash(t, r); if (x) { if (up) { const c: Ctx = { r: { [t.name]: x.row, excluded: r }, p: a, up: null }, v: Row = {}; for (const u of up) v[u.c] = norm(u.f(c)); this.set(t, x.row, v); return { rows: R ? [R(x.row, a)] : [], changes: 1 }; } if (ignore) return { rows: [], changes: 0 }; throw new Error(`UNIQUE constraint failed: ${t.name}.${x.cols.join(", ")}`); } if (t.auto) t.seq = Math.max(t.seq, r[t.auto]); this.put(t, r); return { rows: R ? [R(r, a)] : [], changes: 1 }; };
    } else if (p.eat("UPDATE")) {
      const t = this.T(p.name()); p.need("SET"); const s = one(t, t.name), set = p.list(() => { const c = p.name(); p.need("="); return { c, f: this.c(p.expr(), s) }; }), we = p.eat("WHERE") ? p.expr() : null, hit = this.rowsFor(t, s, we), R = ret(t, t.name);
      run = (a) => { if (t.block.UPDATE) throw new Error(t.block.UPDATE); const l = hit(a); for (const r of l) { const c: Ctx = { r: { [t.name]: r }, p: a, up: null }, v: Row = {}; for (const x of set) v[x.c] = norm(x.f(c)); if (this.clash(t, { ...r, ...v }, r)) throw new Error("UNIQUE constraint failed: " + t.name); this.set(t, r, v); } return { rows: R ? l.map((r) => R(r, a)) : [], changes: l.length }; };
    } else if (p.eat("DELETE", "FROM")) {
      const t = this.T(p.name()), s = one(t, t.name), hit = this.rowsFor(t, s, p.eat("WHERE") ? p.expr() : null), R = ret(t, t.name);
      run = (a) => { if (t.block.DELETE) throw new Error(t.block.DELETE); const l = hit(a); if (l.length) { const gone = new Set(l), before = t.rows; t.rows = t.rows.filter((r) => !gone.has(r)); t.idx.clear(); this.writes++; this.undo?.push(() => { t.rows = before; t.idx.clear(); }); } return { rows: R ? l.map((r) => R(r, a)) : [], changes: l.length }; };
    } else throw new Error("SQL: unsupported statement " + sql.slice(0, 40));
    if (p.i < p.t.length && !p.is(";")) throw new Error("SQL: unread text near " + p.t.slice(p.i, p.i + 5).map((x) => x.v).join(" ") + " in " + sql.slice(0, 80));
    return { all: (...a: any[]) => run(a).rows, get: (...a: any[]) => run(a).rows[0], run: (...a: any[]) => ({ changes: run(a).changes }) };
  }
  private rowsFor(t: Table, s: Scope, e: any) { const w = e && this.c(e, s), k = conj(e).find((x) => x.k === "cmp" && x.op === "=" && x.a.k === "col" && (x.b.k === "param" || x.b.k === "lit")), v = k && this.c(k.b, s); return (a: any[]) => [...(k ? this.look(t, k.a.c, v!({ r: {}, p: a, up: null })) : t.rows)].filter((r) => !w || truth(w({ r: { [t.name]: r }, p: a, up: null }))); }
  exec(sql: string) {
    const s = sql.trim().replace(/;$/, "");
    if (/^BEGIN/i.test(s) && !/CREATE/i.test(s)) { this.undo = []; return; } if (/^COMMIT/i.test(s)) { this.undo = null; return; } if (/^ROLLBACK/i.test(s)) { const u = this.undo ?? []; this.undo = null; while (u.length) u.pop()!(); return; } if (/^PRAGMA/i.test(s)) return;
    for (const x of sql.replace(/--[^\n]*/g, "").split(/;\s*(?=CREATE|$)/i)) {
      let m: RegExpExecArray | null;
      if ((m = /^\s*CREATE TABLE (\w+) \(([\s\S]*)\)\s*$/i.exec(x))) {
        const t: Table = { name: m[1]!, cols: [], def: {}, rows: [], uniq: [], seq: 0, idx: new Map(), block: {} }; let d = 0, cur = ""; const parts: string[] = []; for (const ch of m[2]!) { if (ch === "(") d++; if (ch === ")") d--; if (ch === "," && !d) { parts.push(cur); cur = ""; } else cur += ch; } parts.push(cur);
        for (const q of parts.map((z) => z.trim())) { const k = /^(PRIMARY KEY|UNIQUE)\s*\(([^)]*)\)/i.exec(q); if (k) { t.uniq.push({ c: k[2]!.split(",").map((z) => z.trim()) }); continue; } if (/^(FOREIGN|CHECK)/i.test(q)) continue; const n = /^\w+/.exec(q)![0], df = /DEFAULT (?:'([^']*)'|(-?\d+))/i.exec(q); t.cols.push(n); t.def[n] = df ? (df[1] !== undefined ? df[1] : Number(df[2])) : null; if (/PRIMARY KEY|\bUNIQUE\b/i.test(q)) t.uniq.push({ c: [n] }); if (/AUTOINCREMENT/i.test(q)) t.auto = n; }
        this.tables.set(t.name, t);
      } else if ((m = /^\s*CREATE UNIQUE INDEX \w+ ON (\w+)\((\w+)\) WHERE (\w+) = '(\w+)'/i.exec(x))) { const [, t, c, k, v] = m; this.T(t!).uniq.push({ c: [c!], w: (r) => r[k!] === v }); }
      else if ((m = /^\s*CREATE TRIGGER \w+ BEFORE (\w+) ON (\w+)[\s\S]*RAISE\(ABORT, '([^']*)'/i.exec(x))) this.T(m[2]!).block[m[1]!.toUpperCase()] = m[3]!;
    }
    if (/AUTOINCREMENT/i.test(sql)) { const seqs = [...this.tables.values()].filter((t) => t.auto); this.tables.set("sqlite_sequence", { name: "sqlite_sequence", cols: ["name", "seq"], def: {}, uniq: [], seq: 0, idx: { get: () => undefined, set() {}, clear() {}, [Symbol.iterator]: () => [][Symbol.iterator]() } as any, block: {}, get rows() { return seqs.map((t) => ({ name: t.name, seq: t.seq })); } } as any); }
  }
  dump() { return Object.fromEntries([...this.tables].filter(([n]) => n !== "sqlite_sequence").map(([n, t]) => [n, { rows: t.rows, seq: t.seq }])); }
  load(d: any) { for (const [n, v] of Object.entries<any>(d)) { const t = this.tables.get(n); if (t) { t.rows = v.rows; t.seq = v.seq; t.idx.clear(); } } }
}
export let current: DatabaseSync | null = null;
