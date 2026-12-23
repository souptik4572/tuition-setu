import { usePref } from "~/lib/prefs";

// Written out rather than asked of Intl: the phone's Bengali data uses Bengali digits, and the app keeps 0-9 everywhere.
const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  bn: ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"],
};
const DAYS = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  bn: ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"],
};
type Locale = "en" | "bn";
const parts = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return { m: m - 1, d, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
};
const short = (locale: Locale, m: number) => (locale === "en" ? MONTHS.en[m].slice(0, 3) : MONTHS.bn[m]);

export const makeDates = (locale: Locale, timeZone = "Asia/Kolkata") => {
  const ymdOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(iso));
  const weekday = (ymd: string) => DAYS[locale][parts(ymd).weekday];
  const day = (ymd: string) => `${parts(ymd).d} ${short(locale, parts(ymd).m)}`;
  const time = (iso: string) => {
    const [h, min] = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)).split(":");
    const hour = Number(h);
    const clock = `${hour % 12 || 12}:${min}`;
    if (locale === "en") return `${clock}\u00a0${hour < 12 ? "AM" : "PM"}`;
    const part = hour < 4 ? "রাত" : hour < 12 ? "সকাল" : hour < 16 ? "দুপুর" : hour < 18 ? "বিকেল" : hour < 20 ? "সন্ধে" : "রাত";
    return `${part} ${clock}`;
  };
  return {
    weekday,
    /** 24 Dec */
    day,
    /** Thursday, 24 December */
    long: (ymd: string) => `${weekday(ymd)}, ${parts(ymd).d} ${MONTHS[locale][parts(ymd).m]}`,
    /** Thursday, 24 Dec */
    medium: (ymd: string) => `${weekday(ymd)}, ${day(ymd)}`,
    /** 21–27 Dec */
    range: (from: string, to: string) => (parts(from).m === parts(to).m ? `${parts(from).d}–${day(to)}` : `${day(from)} – ${day(to)}`),
    /** 6:12 PM */
    time,
    /** 24 Dec, from a timestamp */
    dayOf: (iso: string) => day(ymdOf(iso)),
    /** Sunday, 6:12 PM */
    weekdayTime: (iso: string) => `${weekday(ymdOf(iso))}, ${time(iso)}`,
  };
};
export const useDates = () => makeDates(usePref("locale")[0]);
