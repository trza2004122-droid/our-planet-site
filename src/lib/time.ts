/**
 * Time helpers. Everything is evaluated in the shop's timezone
 * (Africa/Cairo), never the visitor's device timezone, so a client
 * abroad still sees the shop's real availability.
 *
 * A "business date" is the day the shop opened. When the shop closes
 * after midnight, late slots belong to the previous business date and
 * get offsets >= 1440 (minutes from that date's 00:00).
 */
import { site, type DayHours } from "@/config/site";

export interface ShopNow {
  /** "YYYY-MM-DD" in Cairo */
  date: string;
  /** minutes since 00:00 Cairo */
  minutes: number;
}

export interface Interval {
  start: number;
  end: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const shopNow = (at: Date = new Date()): ShopNow => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: site.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
};

/** Weekday (0 = Sunday) of a "YYYY-MM-DD" date, independent of device timezone */
export const weekdayOf = (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay();

export const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export const dayDiff = (a: string, b: string) =>
  Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

/** Opening window of a business date as minute offsets, or null when closed */
export const openingWindow = (date: string, hours: Record<number, DayHours> = site.hours): Interval | null => {
  const h = hours[weekdayOf(date)];
  if (!h) return null;
  const start = toMinutes(h.open);
  let end = toMinutes(h.close);
  if (end <= start) end += 1440;
  return { start, end };
};

/** Human clock label for an offset, e.g. 1470 → "12:30 AM" */
export const formatClock = (offset: number) => {
  const m = ((offset % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${pad(m % 60)} ${h24 < 12 ? "AM" : "PM"}`;
};

export const formatHours = (h: DayHours) =>
  h ? `${formatClock(toMinutes(h.open))} – ${formatClock(toMinutes(h.close))}` : "Closed";

/** Absolute minutes from `now.date` 00:00 for an offset on a business date */
const absolute = (date: string, offset: number, now: ShopNow) => dayDiff(now.date, date) * 1440 + offset;

/** Candidate start times on a business date for a service of `duration` minutes */
export const candidateStarts = (date: string, duration: number, now: ShopNow = shopNow()) => {
  const win = openingWindow(date);
  if (!win) return [];
  const starts: number[] = [];
  const lead = now.minutes + site.booking.minLeadMinutes;
  for (let t = win.start; t + duration <= win.end; t += site.booking.step) {
    if (absolute(date, t, now) >= lead) starts.push(t);
  }
  return starts;
};

export const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end;

/**
 * Bookable business dates. Starts from yesterday because a day that closes
 * after midnight can still have open slots in the early hours.
 */
export const bookableDates = (duration: number = site.booking.step, now: ShopNow = shopNow()) => {
  const dates: string[] = [];
  for (let i = -1; i < site.booking.daysAhead; i++) {
    const d = addDays(now.date, i);
    if (candidateStarts(d, duration, now).length > 0) dates.push(d);
  }
  return dates;
};

export const formatDateLong = (date: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

export const dateParts = (date: string) => {
  const d = new Date(`${date}T00:00:00Z`);
  return {
    weekday: new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(d),
    day: d.getUTCDate(),
    month: new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" }).format(d),
  };
};

/** Is the shop open right now? Also returns when it next closes/opens. */
export const openStatus = (now: ShopNow = shopNow()) => {
  for (const offsetDays of [-1, 0]) {
    const date = addDays(now.date, offsetDays);
    const win = openingWindow(date);
    if (!win) continue;
    const t = now.minutes - offsetDays * 1440;
    if (t >= win.start && t < win.end) return { open: true as const, closesAt: formatClock(win.end) };
  }
  for (let i = 0; i < 8; i++) {
    const date = addDays(now.date, i);
    const win = openingWindow(date);
    if (!win) continue;
    if (i > 0 || win.start > now.minutes) {
      const label = i === 0 ? "today" : i === 1 ? "tomorrow" : dateParts(date).weekday;
      return { open: false as const, opensAt: `${formatClock(win.start)} ${label}` };
    }
  }
  return { open: false as const, opensAt: null };
};
