// Demo only. Walks a judge through each requirement of the case, opening the right page as the right person.
import { Badge, Head, IN_PAGE, navigate, Panel, ROLES, useMe } from "./lib";
type Row = [ask: string, how: string, tryIt: string, role: string, to: string, status?: string];
const PARTS: [string, string, Row[]][] = [
  ["No data leaves the office", "Data security, 30 marks", [
    ["Only registered office devices", "The browser holds a key that cannot be copied. No key, no sign-in.", "Open Devices and withdraw this one. You are signed out at once, then register again.", "it_admin", "/security?tab=devices"],
    ["Only the office network", "The server compares your address with the office ranges on every request.", "Press Check access to test an outside address.", "it_admin", "/security?tab=network"],
    ["Contacts stay masked", "Phone and email are encrypted. Seeing one needs a reason and lasts 30 seconds.", "Open any student and press Reveal beside the phone number.", "counsellor", "/students"],
    ["Bulk export is blocked", "There is no export function. Lists stop at 50 rows, and mass viewing raises an alert.", "Read the rules the server enforces.", "it_admin", "/security?tab=rules"],
    ["Every view is logged", "The server writes each entry and seals it to the one before.", "Press Verify the trail.", "it_admin", "/audit"]]],
  ["One CRM for every channel", "Channels, 25 marks", [
    ["One gateway", "Every channel becomes the same kind of event. Repeats are ignored and altered events are refused.", "Press Simulate a message, then choose Tamper with it.", "counsellor", "/inbox"],
    ["Web chat, website form, walk-ins", "These work with no outside company.", IN_PAGE ? "Open the public page, start a chat, choose Staff sign-in, and answer it from the inbox." : "Open the public page in another tab, start a chat, and answer it from the inbox.", "", "/enquire"],
    ["Calls, WhatsApp, SMS, email, video", "The gateway is real. The companies behind these five are simulated.", "See the count for each channel.", "it_admin", "/security?tab=channels", "Simulated"],
    ["One student timeline", "One line for each channel, from first contact to today.", "Open any student and look at the journey.", "counsellor", "/students?sort=last"]]],
  ["The rest of the brief", "", [
    ["Lead capture and allocation", "Rules decide who can take a lead, then the lightest load wins. The reason is shown.", "Press Assign beside a student.", "team_lead", "/allocation"],
    ["Counselling pipeline", "Ten stages. Only allowed moves are offered.", "Drag a card to the next stage.", "counsellor", "/pipeline"],
    ["View for counsellors", "What to do next, today.", "", "counsellor", "/"], ["View for team leads", "Who has no owner, who is late, who is full.", "", "team_lead", "/"], ["View for managers", "Totals only. A manager cannot open a student.", "", "manager", "/"]]]];
export function CaseTour() {
  const me = useMe();
  const open = (r: string, to: string) => (!r ? IN_PAGE ? navigate(to) : window.open(to, "_blank", "noopener") : r === me.user.role ? navigate(to) : window.dispatchEvent(new CustomEvent("switch-role", { detail: { role: r, to } })));
  return <><Head title="Case checklist">Each point in the case, and where to see it. The buttons sign you in as the right person.</Head>
    <div className="stack">{PARTS.map(([title, marks, rows]) => <Panel key={title} title={title} sub={marks}><ul className="list" style={{ marginTop: 8 }}>{rows.map(([ask, how, tryIt, role, to, status]) => <li key={ask}><div className="grow"><span className="strong">{ask}</span> {status && <Badge>{status}</Badge>}<p>{how}</p>{tryIt && <p className="muted small">Try it: {tryIt}</p>}</div><button className="btn sm" onClick={() => open(role, to)} aria-label={`${ask}: ${role ? "open as " + ROLES[role] : "open the public page"}`}>{role ? `Open as ${ROLES[role]!.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}` : "Open public page"}</button></li>)}</ul></Panel>)}</div></>;
}
