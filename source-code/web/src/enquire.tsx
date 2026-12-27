// Public page for prospective students: enquiry form and live chat. It can add messages but never read records.
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { LuMessagesSquare } from "react-icons/lu";
import { Strands } from "./scene";
import { openStudent, Portal, Thread, useStudent, useStudentCase } from "./portal";
import { api, ApiError, Field, formValues, href, IN_PAGE, Load, Note, useData, useSubmit, type Any } from "./lib";

const KEY = "educrm-chat";
const saved = () => { try { return sessionStorage.getItem(KEY) ?? ""; } catch { return ""; } };
export function Page() {
  const o = useData("/api/public/options"), [mode, setMode] = useState(saved() ? "chat" : "form"), [token, setToken] = useState(saved()), [sent, setSent] = useState(false), x = useSubmit(), f = x.fields, [prog, setProg] = useState(""), me = useStudent(), mine = useStudentCase(me), y = useSubmit();
  useEffect(() => { if (token || sent || me) window.scrollTo(0, 0); }, [token, sent, me]);
  useEffect(() => { if (!me) document.title = "Ask about admission | Northfield University"; }, [me]);
  const keep = (t: string) => { setToken(t); try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch { /* chat still works until the tab closes */ } };
  const send = (e: any) => { e.preventDefault(); const v = formValues(e), chat = mode === "chat"; x.submit(async () => { const r = await api("POST", chat ? "/api/public/chat" : "/api/public/enquiry", { ...v, marketingOk: v.marketingOk === "on", notice: v.notice === "on" }); chat ? keep(r.token) : setSent(true); }); };
  const bar = (h: string, p: string) => <header className="bar"><div className="brand"><span>Northfield University<small>Admissions, a fictional institution</small></span></div><div className="hero"><h1>{h}</h1><p>{p}</p></div><Strands /></header>;
  if (me) return <div className="pub">{bar(mine.d ? `Hello, ${mine.d.name.split(" ")[0]}` : "My application", mine.d ? `${mine.d.programme ?? "Course not chosen yet"}${mine.d.campus ? `, ${mine.d.campus}` : ""}. Your reference is ${mine.d.ref}.` : "Opening your details.")}<Portal q={mine} /></div>;
  return <div className="pub">{bar("Ask us about admission", "Choose a course, then send a question or chat with a counsellor during office hours.")}<main id="content"><div className="stack">
    {token ? <Chat token={token} end={() => keep("")} /> : sent ? <><Note tone="good"><strong>Thank you, we have your question.</strong> A counsellor will reply on the phone number or email you gave.</Note><div><button className="btn" onClick={() => setSent(false)}>Send another question</button></div></> :
      <Load q={o}>{(l: Any) => <section className="panel pad"><form className="form two" noValidate onSubmit={send}><fieldset className="full"><legend className="flabel" style={{ marginBottom: 8 }}>Which course are you interested in? <span className="muted">(optional)</span></legend><div className="courses">{l.programmes.map((p: Any) => <button type="button" key={p.id} aria-pressed={prog === p.id} onClick={() => setProg(prog === p.id ? "" : p.id)}><strong>{p.code}</strong><span>{p.name}</span></button>)}</div></fieldset><div className="full seg" role="radiogroup" aria-label="How would you like to talk?">{[["form", "Send a question"], ["chat", "Start a live chat"]].map(([v, n]) => <label key={v} className="check"><input type="radio" name="mode" checked={mode === v} onChange={() => setMode(v!)} />{n}</label>)}</div>
        {x.error && <div className="full"><Note tone="bad">{x.error.message}</Note></div>}
        <Field label="Your name" name="name" required full autoComplete="name" error={f.name} /><Field label="Phone" name="phone" type="tel" autoComplete="tel" hint="Phone or email is needed" error={f.phone} /><Field label="Email" name="email" type="email" autoComplete="email" error={f.email} />
        <input type="hidden" name="programmeId" value={prog} /><Field label="Campus" name="campusId" options={[["", "Any campus"], ...l.campuses.map((p: Any) => [p.id, p.name])]} /><Field label="Language you prefer" name="language" options={l.languages} />
        <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
        <Field label="Your question" name="message" as="textarea" required full error={f.message} />
        <div className="full stack gap-s"><details><summary>How we use your details</summary><p className="small" style={{ marginTop: 6 }}>We use your name, contact details and messages to answer your enquiry and support an application. Only authorised admissions staff can open them, and each view is logged. You can ask for a copy, a correction or erasure, and we aim to answer within {l.privacyDays} days. This is demonstration text (version {l.noticeVersion}), not a reviewed legal notice.</p></details>
          <label className="check"><input type="checkbox" name="notice" aria-invalid={!!f.notice} />I have read how my details are used</label>{f.notice && <span className="err small" style={{ color: "var(--bad)" }}>{f.notice}</span>}<label className="check"><input type="checkbox" name="marketingOk" />Also send me news about events and scholarships (optional)</label></div>
        <div className="full"><button className="btn primary" disabled={x.busy}>{x.busy ? "Sending" : mode === "chat" ? "Start chat" : "Send question"}</button></div></form></section>}</Load>}</div>
    <aside className="stack"><Note tone="warn">This is a demonstration. Please do not enter real personal details.</Note><section className="panel pad"><h2>Visit us</h2><p className="muted" style={{ marginTop: 6 }}>Monday to Saturday, 9:30 am to 6:30 pm, at the Bengaluru, Mumbai and Delhi campuses.</p></section>{!!o.data?.demo && <section className="panel pad stack gap-s"><h2>Already applied?</h2><p className="muted">See your application and message your counsellor.</p>{y.error && <Note tone="bad">{y.error.message}</Note>}<div><button className="btn" disabled={y.busy} onClick={() => y.submit(openStudent)}>Open the student demo account</button></div></section>}<a href={href("/")}>Staff sign-in</a></aside></main></div>;
}
function Chat({ token, end }: { token: string; end: () => void }) {
  const [m, setM] = useState<Any[]>([]), [err, setErr] = useState<ApiError | null>(null), h = { "X-Chat-Token": token };
  const load = () => api("GET", "/api/public/chat/messages", undefined, h).then((r) => { setM(r.messages); setErr(null); }, setErr);
  useEffect(() => { load(); const i = setInterval(load, 2500); return () => clearInterval(i); }, []);
  return <section className="panel pad stack"><div className="row between"><h2 className="row"><LuMessagesSquare size={18} aria-hidden="true" />Live chat</h2><button className="btn sm" onClick={end}>End chat</button></div>{err && <Note tone="warn">{err.message}</Note>}
    <Thread messages={m} send={async (body) => { await api("POST", "/api/public/chat/messages", { body }, h); await load(); }} /></section>;
}
if (!IN_PAGE) createRoot(document.getElementById("root")!).render(<Page />);
