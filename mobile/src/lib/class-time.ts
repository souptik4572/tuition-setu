import { hourIn, todayIn } from "@/lib/util/dates";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
/** Batches have no end time, so a class counts as over this long after it starts. */
export const CLASS_MINUTES = 45;

/** "Tue/Thu 5 PM" → Tuesday and Thursday, from 17:00. Batches are free text, so null when a day or a time is missing. */
export function parseBatch(label: string): { days: number[]; start: number; clock: string } | null {
  const days = [...label.matchAll(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*/gi)].map((m) => DAYS.indexOf(m[1].toLowerCase()));
  const time = /\b(1[0-2]|[1-9])(?::([0-5]\d))?\s*([ap])m\b/i.exec(label);
  if (!days.length || !time) return null;
  const [, hour, minute = "00", half] = time;
  return {
    days,
    start: ((Number(hour) % 12) + (half.toLowerCase() === "p" ? 12 : 0)) * 60 + Number(minute),
    clock: `${hour}${minute === "00" ? "" : `:${minute}`}\u00a0${half.toUpperCase()}M`,
  };
}

/** Today's batch to ask about: the latest one that has had time to finish. */
export function batchJustTaught(labels: string[], timeZone: string, now = new Date()): { label: string; clock: string } | null {
  const [y, m, d] = todayIn(timeZone, now).split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const minute = Number(new Intl.DateTimeFormat("en-GB", { timeZone, minute: "numeric" }).format(now));
  const clockNow = hourIn(timeZone, now) * 60 + minute;
  const taught = labels
    .flatMap((label) => {
      const time = parseBatch(label);
      return time?.days.includes(weekday) && time.start + CLASS_MINUTES <= clockNow ? [{ label, ...time }] : [];
    })
    .sort((a, b) => b.start - a.start);
  return taught[0] ?? null;
}
