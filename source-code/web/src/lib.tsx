import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { LuCheck, LuChevronRight, LuFootprints, LuGlobe, LuInfo, LuMail, LuMessageCircle, LuMessagesSquare, LuMessageSquareText, LuPhone, LuTriangleAlert, LuUserPlus, LuVideo, LuX } from "react-icons/lu";

// ---------- server access ----------
export type Any = Record<string, any>;
export class ApiError extends Error { constructor(public status: number, public code: string, message: string, public fields: Record<string, string> = {}, public data: Any = {}) { super(message); } }
// True in the single-file web page, where the server code runs inside the page and addresses follow a "#".
declare const __PAGE__: boolean;
export const IN_PAGE = __PAGE__;
/** crypto.randomUUID is missing on pages opened as a file on a phone. */
export const uid = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
type Transport = (path: string, init: { method: string; headers: Record<string, string>; body?: string }) => Promise<{ ok: boolean; status: number; json(): Promise<any> }>;
let transport: Transport = (path, init) => fetch(path, { credentials: "same-origin", ...init });
export const setTransport = (t: Transport) => { transport = t; };
let csrf = "";
export const setCsrf = (v: string) => { csrf = v; };
export async function api<T = any>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<T> {
  let r: Awaited<ReturnType<Transport>>;
  try { r = await transport(path, { method, headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(csrf ? { "X-CSRF-Token": csrf } : {}), ...headers }, body: body === undefined ? undefined : JSON.stringify(body) }); }
  catch { throw new ApiError(0, "offline", "The server cannot be reached. Check your connection and try again."); }
  const d: any = await r.json().catch(() => ({}));
  if (r.ok) return d;
  if (d.code === "signed_out" || d.code === "outside_office") window.dispatchEvent(new CustomEvent("signed-out", { detail: d }));
  throw new ApiError(r.status, d.code ?? "error", d.message ?? "The request did not succeed.", d.fields, d);
}
export function useData<T = Any>(path: string | null, poll = 0) {
  const [s, set] = useState<{ data: T | null; error: ApiError | null; path: string | null }>({ data: null, error: null, path: null });
  const [tick, setTick] = useState(0), reload = useCallback(() => setTick((t) => t + 1), []);
  useEffect(() => {
    if (!path) return; let live = true;
    const load = () => api<T>("GET", path).then((data) => live && set({ data, error: null, path }), (error) => live && set((p) => ({ data: p.path === path ? p.data : null, error, path })));
    load(); const t = poll ? setInterval(() => document.visibilityState === "visible" && load(), poll) : 0;
    return () => { live = false; clearInterval(t); };
  }, [path, tick, poll]);
  return { data: s.data, error: s.error, stale: s.path !== path, reload };
}
export function useSubmit() {
  const [busy, setBusy] = useState(false), [error, setError] = useState<ApiError | null>(null), lock = useRef(false);
  const submit = async (fn: () => Promise<any>) => {
    if (lock.current) return; lock.current = true; setBusy(true); setError(null);
    try { return await fn(); } catch (e) { setError(e as ApiError); } finally { lock.current = false; setBusy(false); }
  };
  return { busy, error, fields: error?.fields ?? {}, submit, setError };
}
export const formValues = (e: Any): Any => Object.fromEntries(new FormData(e.currentTarget ?? e.target));

// ---------- routing ----------
const here = () => (IN_PAGE ? new URL(location.hash.slice(1) || "/", "http://page") : location);
export const href = (to: string) => (IN_PAGE ? "#" + to : to);
export function navigate(to: string, replace = false) { const l = here(); if (to === l.pathname + l.search) return; if (!IN_PAGE) history[replace ? "replaceState" : "pushState"](null, "", to); else if (replace) location.replace("#" + to); else location.hash = to; window.dispatchEvent(new Event("route")); }
export function useRoute() {
  const read = () => { const l = here(); return { path: l.pathname, q: new URLSearchParams(l.search) }; };
  const [r, set] = useState(read);
  useEffect(() => { const f = () => set(read()); window.addEventListener("popstate", f); window.addEventListener("route", f); return () => { window.removeEventListener("popstate", f); window.removeEventListener("route", f); }; }, []);
  return r;
}
export const setQuery = (changes: Record<string, string>) => { const q = new URLSearchParams(here().search); for (const [k, v] of Object.entries(changes)) v ? q.set(k, v) : q.delete(k); if (!("page" in changes)) q.delete("page"); const s = q.toString(); navigate(here().pathname + (s ? "?" + s : ""), true); };
export function Link({ to, children, ...rest }: Any) { return <a href={href(to)} {...rest} onClick={(e: any) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); rest.onClick?.(e); navigate(to); }}>{children}</a>; }

// ---------- session ----------
export interface Me extends Any { user: Any; permissions: string[]; lookups: Any; demo: boolean }
export const Session = createContext<Me>(null as any);
export const useMe = () => useContext(Session);
export const useCan = () => { const me = useMe(); return (p: string) => me.permissions.includes(p); };
export const refreshBadges = () => window.dispatchEvent(new Event("badges"));

// ---------- words and dates ----------
export const ROLES: Record<string, string> = { counsellor: "Counsellor", team_lead: "Team lead", manager: "Admissions manager", it_admin: "IT and security", privacy_officer: "Privacy officer", system: "System" };
export const STAGE: Record<string, [string, string]> = { new: ["New enquiry", "info"], contacted: ["Contacted", ""], counselling_scheduled: ["Counselling scheduled", ""], counselling_completed: ["Counselling completed", ""], application_started: ["Application started", ""], application_submitted: ["Application submitted", ""], under_review: ["Under review", "warn"], admitted: ["Admitted", "good"], enrolled: ["Enrolled", "good"], closed: ["Closed or withdrawn", ""] };
export const CHANNEL: Record<string, [string, any]> = { phone: ["Phone", LuPhone], whatsapp: ["WhatsApp", LuMessageCircle], sms: ["SMS", LuMessageSquareText], email: ["Email", LuMail], website: ["Website", LuGlobe], chat: ["Live chat", LuMessagesSquare], video: ["Video", LuVideo], walk_in: ["Walk-in", LuFootprints], referral: ["Referral", LuUserPlus] };
export const chName = (c: string) => CHANNEL[c]?.[0] ?? c;
export function ChannelIcon({ c, size = 16 }: { c: string; size?: number }) { const I = CHANNEL[c]?.[1] ?? LuInfo; return <I size={size} aria-hidden="true" data-ch={c} className="chi" />; }
const TZ = "Asia/Kolkata", fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: TZ, ...o });
const fTime = fmt({ hour: "numeric", minute: "2-digit" }), fDay = fmt({ day: "numeric", month: "short" }), fFull = fmt({ day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }), fKey = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
export const day = (t: string) => fDay.format(new Date(t)), full = (t: string) => fFull.format(new Date(t));
export function when(t: string) { const d = new Date(t), diff = Math.round((Date.parse(fKey.format(d)) - Date.parse(fKey.format(new Date()))) / 864e5); return (diff === 0 ? "Today" : diff === -1 ? "Yesterday" : diff === 1 ? "Tomorrow" : fDay.format(d)) + ", " + fTime.format(d); }
export const fromLocal = (v: string) => (v ? new Date(v + ":00+05:30").toISOString() : "");
export const toLocal = (ms: number) => new Date(ms + 330 * 6e4).toISOString().slice(0, 16);
export const nextSlot = () => { const d = new Date(Date.now() + 864e5 + 330 * 6e4); if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10) + "T11:00"; };
export const duration = (m: number | null) => (m === null ? "No data" : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + " min" : ""}`.trim());
export const pct = (r: Any) => (r.pct === null ? "Too few" : `${r.pct}%`);
export const plural = (n: number, one: string, many = one.endsWith("y") && !one.endsWith("ay") ? one.slice(0, -1) + "ies" : one + "s") => `${n} ${n === 1 ? one : many}`;

// ---------- interface pieces ----------
export function Badge({ tone = "", children }: { tone?: string; children?: ReactNode }) { return <span className={"badge " + tone}>{children}</span>; }
export const StageBadge = ({ s }: { s: string }) => <Badge tone={STAGE[s]?.[1]}>{STAGE[s]?.[0] ?? s}</Badge>;
/** A figure that counts up when it first appears. The words around the number never change. */
export function Count({ v }: { v: any }) {
  const m = /^(\d+)(\.\d+)?(\D*)$/.exec(String(v)), to = m ? Number(m[1]! + (m[2] ?? "")) : 0, from = useRef(0), [n, set] = useState(() => (m && !matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : to));
  useEffect(() => { if (!m || n === to) return; if (matchMedia("(prefers-reduced-motion: reduce)").matches) return set(to); const a = from.current, t0 = performance.now(); let id = requestAnimationFrame(function f(t) { const p = Math.max(0, Math.min(1, (t - t0) / 650)); set(p === 1 ? to : a + (to - a) * (1 - (1 - p) ** 3)); if (p < 1) id = requestAnimationFrame(f); else from.current = to; }); return () => cancelAnimationFrame(id); }, [to]);
  return <span className="v">{m ? n.toFixed(m[2] ? m[2].length - 1 : 0) + m[3] : v}</span>;
}
const hue = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) % 6;
export const Avatar = ({ name }: { name: string }) => <span className={"avatar h" + hue(name)} aria-hidden="true">{name.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span>;
export function Note({ tone = "", children }: { tone?: string; children?: ReactNode }) { const I = tone === "good" ? LuCheck : tone ? LuTriangleAlert : LuInfo; return <div className={"note " + tone} role={tone === "bad" ? "alert" : undefined}><I size={16} aria-hidden="true" /><div>{children}</div></div>; }
export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) { return <div className="empty"><strong>{title}</strong>{children}{action && <div>{action}</div>}</div>; }
export function Loading({ rows = 5 }: { rows?: number }) { return <div className="pad stack" role="status"><span className="sr">Loading</span>{Array.from({ length: rows }, (_, i) => <div key={i} className="sk" style={{ width: `${92 - ((i * 17) % 40)}%` }} />)}</div>; }
export function Failed({ error, retry }: { error: ApiError; retry: () => void }) { return <Empty title={error.status === 404 ? "Not available to you" : error.status === 403 ? "Not allowed for your role" : "This could not be loaded"} action={<button className="btn" onClick={retry}>Try again</button>}>{error.message}</Empty>; }
export function Load({ q, rows, children }: { q: { data: any; error: ApiError | null; reload: () => void }; rows?: number; children: (d: any) => ReactNode }) { return q.data ? <>{q.error && <Note tone="warn">Showing earlier data. {q.error.message}</Note>}{children(q.data)}</> : q.error ? <Failed error={q.error} retry={q.reload} /> : <Loading rows={rows} />; }
export function Head({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) { useEffect(() => { document.title = title + " | EduCRM"; }, [title]); return <div className="head"><div><h1>{title}</h1>{children && <p>{children}</p>}</div>{actions && <div className="row">{actions}</div>}</div>; }
export function Panel({ title, sub, action, children, className = "" }: { title?: string; sub?: ReactNode; action?: ReactNode; children?: ReactNode; className?: string }) { return <section className={"panel " + className}>{title && <header><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>{action}</header>}{children}</section>; }
export function Field({ label, name, error, hint, options, as = options ? "select" : "input", full: wide, children, ...rest }: Any) {
  const id = useId(), ids = [error && id + "e", hint && id + "h"].filter(Boolean).join(" ") || undefined, Tag = as;
  return <div className={"field" + (wide ? " full" : "")}><label htmlFor={id}>{label}{rest.required ? "" : rest.optional ? <span className="muted"> (optional)</span> : ""}</label>
    <Tag id={id} name={name} aria-invalid={!!error} aria-describedby={ids} {...{ ...rest, optional: undefined }}>{options ? options.map((o: any) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; }) : children}</Tag>
    {hint && <span className="hint" id={id + "h"}>{hint}</span>}{error && <span className="err" id={id + "e"}>{error}</span>}</div>;
}
export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children?: ReactNode; wide?: boolean }) {
  const ref = useRef<any>(null), id = useId(), back = useRef<Any | null>(null);
  useEffect(() => { back.current = document.activeElement as any; const d = ref.current; if (!d.open) d.showModal(); return () => { d.close(); back.current?.focus?.(); }; }, []);
  return <dialog ref={ref} className={wide ? "wide" : ""} aria-labelledby={id} onCancel={(e: any) => { e.preventDefault(); onClose(); }} onMouseDown={(e: any) => e.target === ref.current && onClose()}>
    <header><h2 id={id}>{title}</h2><button className="btn ghost icon" onClick={onClose} aria-label="Close"><LuX size={18} /></button></header><div className="body">{children}</div></dialog>;
}
export function Actions({ busy, label, onCancel, danger, disabled }: { busy: boolean; label: string; onCancel: () => void; danger?: boolean; disabled?: boolean }) { return <div className="actions full"><button type="button" className="btn" onClick={onCancel}>Cancel</button><button className={"btn primary" + (danger ? " danger" : "")} disabled={busy || disabled}>{busy ? "Saving" : label}</button></div>; }
/** A dialog with one form: collects values, shows server errors beside the right field, closes on success. */
export function FormModal({ title, label, onClose, send, children, intro, danger, wide }: { title: string; label: string; onClose: () => void; send: (v: Any) => Promise<any>; children?: (fields: Record<string, string>) => ReactNode; intro?: ReactNode; danger?: boolean; wide?: boolean }) {
  const s = useSubmit();
  return <Modal title={title} onClose={onClose} wide={wide}><form className="form" noValidate onSubmit={(e: any) => { e.preventDefault(); const v = formValues(e); s.submit(async () => { await send(v); onClose(); }); }}>
    {intro && <div className="muted">{intro}</div>}{s.error && <Note tone="bad">{s.error.message}</Note>}{children?.(s.fields)}<Actions busy={s.busy} label={label} onCancel={onClose} danger={danger} /></form></Modal>;
}
export function Tabs({ items, value, onChange, label }: { items: [string, string, (number | undefined)?][]; value: string; onChange: (v: string) => void; label: string }) {
  const key = (e: any) => { const i = items.findIndex((x) => x[0] === value), n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -9; if (n === -9) return; e.preventDefault(); const t = items[(n + items.length) % items.length]!; onChange(t[0]); e.currentTarget.children[(n + items.length) % items.length].focus(); };
  return <div className="tabs" role="tablist" aria-label={label} onKeyDown={key}>{items.map(([id, name, n]) => <button key={id} type="button" role="tab" aria-selected={value === id} tabIndex={value === id ? 0 : -1} onClick={() => onChange(id)}>{name}{n !== undefined && <span className="n">{n}</span>}</button>)}</div>;
}
export function Pager({ page, pages, total, noun, onPage }: Any) { return <nav className="pager" aria-label="Pages"><span>{plural(total, noun)}</span><div className="row"><button className="btn sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button><span>Page {page} of {pages}</span><button className="btn sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button></div></nav>; }
export const toast = (text: string, bad = false) => window.dispatchEvent(new CustomEvent("toast", { detail: { text, bad } }));
export function Toasts() {
  const [l, set] = useState<{ id: number; text: string; bad: boolean }[]>([]);
  useEffect(() => { let n = 0; const f = (e: any) => { const id = ++n; set((x) => [...x.slice(-2), { id, ...e.detail }]); setTimeout(() => set((x) => x.filter((t) => t.id !== id)), 5000); }; window.addEventListener("toast", f); return () => window.removeEventListener("toast", f); }, []);
  return <div className="toasts" role="status" aria-live="polite">{l.map((t) => <div key={t.id} className={"toast" + (t.bad ? " bad" : "")}>{t.bad ? <LuTriangleAlert size={16} aria-hidden="true" /> : <LuCheck size={16} aria-hidden="true" />}{t.text}</div>)}</div>;
}
/** Where the student stands on the way from enquiry to enrolment. */
export function StagePath({ s }: { s: string }) {
  const all = Object.keys(STAGE).filter((k) => k !== "closed"), i = all.indexOf(s); if (i < 0) return null;
  return <ol className="path" aria-label={`Stage ${i + 1} of ${all.length}: ${STAGE[s]![0]}`} style={{ "--p": i / (all.length - 1) } as any}>{all.map((k, n) => <li key={k} className={n < i ? "past" : n === i ? "now" : ""} aria-current={n === i ? "step" : undefined} style={{ "--i": n } as any}><i aria-hidden="true">{n < i || s === "enrolled" ? <LuCheck size={11} strokeWidth={3} /> : null}</i><span>{STAGE[k]![0]}</span></li>)}</ol>;
}

export function Bars({ items, label }: { items: { name: ReactNode; n: number; text?: ReactNode; max?: number; hot?: boolean }[]; label: string }) { const top = Math.max(1, ...items.map((i) => i.max ?? i.n)); return <ul className="bars" aria-label={label}>{items.map((i, k) => <li key={k} style={{ "--i": k } as any}><span>{i.name}</span><div className={"track" + (i.max ? " capline" : "")}><div className={"fill" + (i.hot ? " hot" : "")} style={{ width: `${(Math.min(i.n, i.max ?? i.n) / (i.max ?? top)) * 100}%` }} /></div><span className="val">{i.text ?? i.n}</span></li>)}</ul>; }
export const More = ({ to, children }: { to: string; children?: ReactNode }) => <Link to={to} className="linkish row" style={{ gap: 3 }}>{children}<LuChevronRight size={15} aria-hidden="true" /></Link>;
export function Reveal({ sref, field, value }: { sref: string; field: "phone" | "email"; value: string | null }) {
  const [open, setOpen] = useState(false), [shown, setShown] = useState(""), t = useRef<any>(0);
  useEffect(() => () => clearTimeout(t.current), []);
  if (!value) return <span className="muted">Not on record</span>;
  return <span className="row" style={{ gap: 8 }}><span>{shown || value}</span>{shown ? <button className="linkish" onClick={() => setShown("")}>Hide</button> : <button className="linkish" onClick={() => setOpen(true)} aria-label={`Reveal ${field}`}>Reveal</button>}
    {open && <FormModal title={`Reveal ${field}`} label={`Reveal ${field}`} onClose={() => setOpen(false)} intro="You can message the student without seeing this. A reveal is recorded with your name and reason, and hides again after 30 seconds."
      send={async (v) => { const r = await api("POST", `/api/students/${sref}/reveal`, { field, purpose: v.purpose }); setShown(r.value); t.current = setTimeout(() => setShown(""), r.hideAfterSeconds * 1000); }}>
      {(f) => <Field label="Why do you need it?" name="purpose" required error={f.purpose} placeholder="Student asked for a call from the desk phone" />}</FormModal>}</span>;
}
