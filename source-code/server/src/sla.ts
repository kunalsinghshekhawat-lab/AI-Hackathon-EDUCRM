// Working-hours arithmetic. The institution runs on India Standard Time (UTC+05:30, no DST).
import type { Hours } from "./core";
const IST = 330 * 60_000, DAY = 86_400_000;
const mins = (t: string) => { const [h, m] = t.split(":").map(Number); return h! * 60 + m!; };
const dayStart = (ms: number) => Math.floor((ms + IST) / DAY) * DAY - IST;
export const istDate = (ms: number) => new Date(ms + IST).toISOString().slice(0, 10);

function openWindow(day: number, h: Hours): [number, number] | null {
  const local = new Date(day + IST);
  if (!h.days.includes(local.getUTCDay()) || h.holidays.includes(local.toISOString().slice(0, 10))) return null;
  return [day + mins(h.start) * 60_000, day + mins(h.end) * 60_000];
}
/** Minutes between two instants that fall inside operating hours. */
export function workingMinutes(from: number, to: number, h: Hours): number {
  let total = 0;
  for (let d = dayStart(from); d < to; d += DAY) {
    const w = openWindow(d, h);
    if (w) total += Math.max(0, Math.min(to, w[1]) - Math.max(from, w[0]));
  }
  return Math.round(total / 60_000);
}
/** The instant at which `minutes` of operating time will have elapsed since `from`. */
export function addWorkingMinutes(from: number, minutes: number, h: Hours): number {
  let left = minutes * 60_000;
  for (let d = dayStart(from), i = 0; i < 400; d += DAY, i++) {
    const w = openWindow(d, h); if (!w) continue;
    const s = Math.max(from, w[0]); if (s >= w[1]) continue;
    if (w[1] - s >= left) return s + left;
    left -= w[1] - s;
  }
  return from + 400 * DAY;
}
export const startOfDay = dayStart;
