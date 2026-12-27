// The one picture EduCRM is about: every channel running into one student's timeline.
// Drawn in SVG and moved with CSS, so it stops for people who ask for reduced motion, and it can be paused.
import { useState } from "react";
import { LuPause, LuPlay } from "react-icons/lu";
import { CHANNEL } from "./lib";
const LANES = ["phone", "whatsapp", "sms", "email", "website", "chat", "video", "walk_in"];
export function Scene() {
  const [off, setOff] = useState(false);
  return <div className={"scene" + (off ? " off" : "")}><svg viewBox="0 0 540 300" preserveAspectRatio="xMinYMid meet" aria-hidden="true">
    {LANES.map((c, i) => { const y = 22 + i * 36.5, Icon = CHANNEL[c]![1], d = `M124 ${y} C 250 ${y} 232 150 330 150 L 384 150`, row = 86 + i * 20; return <g key={c} data-ch={c} style={{ "--i": i } as any}>
      <path className="wire" d={d} pathLength={1} /><rect className="tag" x="1" y={y - 14} width="123" height="28" rx="14" /><Icon x="12" y={y - 8} width="16" height="16" className="ic" /><text x="36" y={y + 4.5}>{CHANNEL[c]![0]}</text>
      <circle className="dot" r="4.5" style={{ offsetPath: `path("${d}")` } as any} /></g>; })}
    <rect className="card" x="384" y="28" width="154" height="244" rx="14" /><circle cx="410" cy="56" r="13" className="face" /><text x="410" y="60.5" textAnchor="middle" className="ini">NR</text><text x="431" y="53" className="nm">Nisha Rane</text><rect x="431" y="60" width="66" height="5" rx="2.5" className="line" />
    <path className="spine" d="M405 92 V 246" />
    {LANES.map((c, i) => { const y = 96 + i * 21; return <g key={c} data-ch={c} className="stop" style={{ "--i": i } as any}><circle cx="405" cy={y} r="5" /><rect x="420" y={y - 3} width={[84, 62, 96, 74, 90, 58, 80, 68][i]} height="6" rx="3" /></g>; })}
  </svg><button type="button" className="pause" onClick={() => setOff(!off)} aria-label={off ? "Play the animation" : "Pause the animation"}>{off ? <LuPlay size={14} /> : <LuPause size={14} />}</button></div>;
}
/** The same idea as a quiet line drawing for the home page. Draws once. */
export const Strands = () => <svg className="strands" viewBox="0 0 520 120" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">{LANES.map((c, i) => <path key={c} data-ch={c} style={{ "--i": i } as any} pathLength={1} d={`M0 ${6 + i * 15.4} C 190 ${6 + i * 15.4} 210 60 350 60 L 520 60`} />)}</svg>;
