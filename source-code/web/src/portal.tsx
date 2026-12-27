// The student demo account: one invented applicant sees their own case and chats with admissions.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { LuCheck, LuMessagesSquare, LuSend } from "react-icons/lu";
import { api, ApiError, Avatar, href, IN_PAGE, Loading, navigate, Note, Panel, STAGE, StagePath, useSubmit, type Any } from "./lib";
const KEY = "educrm-student"; let memory = "";
export const studentToken = () => { try { return sessionStorage.getItem(KEY) ?? memory; } catch { return memory; } };
const keep = (t: string) => { memory = t; try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch { /* lasts until the page closes */ } window.dispatchEvent(new Event("student")); };
export async function openStudent() { const r = await api("POST", "/api/demo/student", {}); keep(r.token); if (IN_PAGE) navigate("/enquire"); else if (location.pathname !== "/enquire") location.assign("/enquire"); }

export function useStudent() { const [t, set] = useState(studentToken()); useEffect(() => { const f = () => set(studentToken()); addEventListener("student", f); return () => removeEventListener("student", f); }, []); return t; }
export function Thread({ messages, send, empty }: { messages: Any[]; send: (body: string) => Promise<any>; empty?: ReactNode }) {
  const [t, setT] = useState(""), x = useSubmit(), box = useRef<any>(null);
  useEffect(() => { box.current?.scrollTo(0, 1e6); }, [messages.length]);
  return <>{x.error && <Note tone="bad">{x.error.message}</Note>}
    <div className="chatlog thread" ref={box} tabIndex={0} role="log" aria-label="Chat messages">{!messages.length && empty}{messages.map((i) => <div key={i.id} className={"msg" + (i.direction === "inbound" ? " out" : "")}><div className="b pre">{i.body}</div><div className="m">{i.direction === "inbound" ? "You" : "Admissions"}</div></div>)}</div>
    <form className="row" style={{ flexWrap: "nowrap" }} onSubmit={(e: any) => { e.preventDefault(); if (!t.trim()) return; x.submit(async () => { await send(t); setT(""); }); }}><input aria-label="Your message" value={t} maxLength={1000} onChange={(e: any) => setT(e.target.value)} placeholder="Type a message" /><button className="btn primary" disabled={x.busy}><LuSend size={15} aria-hidden="true" />Send</button></form></>;
}
const NEXT: Record<string, string> = { new: "A counsellor will contact you soon.", contacted: "Your counsellor will suggest a time to talk.", counselling_scheduled: "Your counselling session is booked.", counselling_completed: "You can start your application now.", application_submitted: "We have your application. Nothing is needed from you now.", under_review: "The admissions team is reading your application.", admitted: "Congratulations, you have an offer. Ask your counsellor how to accept it.", enrolled: "You are enrolled. Welcome!", closed: "This application is closed. Send us a message if you want to open it again." };
export function useStudentCase(token: string) {
  const [d, set] = useState<Any | null>(null), [err, setErr] = useState<ApiError | null>(null), h = { "X-Chat-Token": token };
  const load = () => api("GET", "/api/demo/student", undefined, h).then((r) => { set(r); setErr(null); }, (e) => { if (e.status === 401) return keep(""); setErr(e); });
  useEffect(() => { if (!token) { set(null); return; } load(); const i = setInterval(load, 2500); return () => clearInterval(i); }, [token]);
  return { d, err, send: async (body: string) => { await api("POST", "/api/public/chat/messages", { body }, h); await load(); } };
}
export function Portal({ q }: { q: ReturnType<typeof useStudentCase> }) {
  const d = q.d; useEffect(() => { document.title = "My application | Northfield University"; }, []);
  if (!d) return <main id="content">{q.err ? <Note tone="bad">{q.err.message}</Note> : <section className="panel"><Loading rows={5} /></section>}</main>;
  const left = d.checklist.filter((c: Any) => !c.done), open = d.stage === "application_started";
  return <main id="content"><div className="stack">{q.err && <Note tone="warn">Showing earlier details. {q.err.message}</Note>}
    <Panel title="Where your application is" sub={`Now: ${STAGE[d.stage]![0]}`}><div className="pad"><StagePath s={d.stage} /></div></Panel>
    <Note tone={d.stage === "admitted" || d.stage === "enrolled" ? "good" : ""}><strong>What happens next.</strong> {open ? (left.length ? `We still need ${left.length} of ${d.checklist.length} documents from you.` : "We have all your documents. Your counsellor will submit your application.") : NEXT[d.stage]}</Note>
    <section className="panel pad stack"><h2 className="row"><LuMessagesSquare size={18} aria-hidden="true" />Chat with admissions</h2><Thread messages={d.messages} send={q.send} empty={<p className="muted">Ask anything about your course, documents or fees. Replies appear here.</p>} /></section></div>
    <aside className="stack"><Panel title="Your documents" sub={`${d.checklist.length - left.length} of ${d.checklist.length} received`}><ul className="list docs" style={{ marginTop: 8 }}>{d.checklist.map((c: Any) => <li key={c.name} className={c.done ? "ok" : ""}><i aria-hidden="true">{c.done && <LuCheck size={12} strokeWidth={3} />}</i><span className="grow">{c.name}</span><span className="small muted">{c.done ? "Received" : "Needed"}</span></li>)}</ul></Panel>
      <Panel title="Your counsellor"><div className="pad row">{d.counsellor ? <><Avatar name={d.counsellor} /><span className="strong">{d.counsellor}</span></> : <span className="muted">We are choosing the right person for you.</span>}</div></Panel>
      <Note tone="warn">Demo account of an invented student. A real student would first confirm who they are, for example with a one-time code.</Note>
      <button className="btn" onClick={() => { keep(""); }}>Sign out</button><a href={href("/")}>Staff sign-in</a></aside></main>;
}
