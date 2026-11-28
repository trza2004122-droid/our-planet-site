import { describe, expect, it } from "vitest";
import { normalizePhone, isFree } from "./booking";
import { candidateStarts, openStatus, bookableDates, formatClock, openingWindow, weekdayOf } from "./time";
import { site } from "@/config/site";

describe("normalizePhone", () => {
  it("accepts Egyptian mobiles in common formats", () => {
    expect(normalizePhone("01012345678")).toBe("+201012345678");
    expect(normalizePhone("010 1234 5678")).toBe("+201012345678");
    expect(normalizePhone("+20 101 234 5678")).toBe("+201012345678");
    expect(normalizePhone("201512345678")).toBe("+201512345678");
  });
  it("accepts international numbers with a + or 00 prefix", () => {
    expect(normalizePhone("+44 7700 900123")).toBe("+447700900123");
    expect(normalizePhone("00971501234567")).toBe("+971501234567");
  });
  it("rejects junk", () => {
    expect(normalizePhone("")).toBeNull();
    expect(normalizePhone("12345")).toBeNull();
    expect(normalizePhone("0101234567")).toBeNull();
    expect(normalizePhone("01312345678")).toBeNull();
    expect(normalizePhone("call me")).toBeNull();
  });
});

describe("slots", () => {
  // A Monday far in the future so nothing is "past"
  const date = "2030-01-07";
  const farNow = { date: "2030-01-01", minutes: 600 };

  it("generates starts inside opening hours that fit the service", () => {
    const win = openingWindow(date)!;
    const starts = candidateStarts(date, 60, farNow);
    expect(starts[0]).toBe(win.start);
    expect(starts.every((s) => s + 60 <= win.end)).toBe(true);
    expect(starts.every((s) => (s - win.start) % site.booking.step === 0)).toBe(true);
  });

  it("hides times that already passed today (plus lead time)", () => {
    const today = { date, minutes: 15 * 60 };
    const starts = candidateStarts(date, 30, today);
    expect(Math.min(...starts)).toBeGreaterThanOrEqual(15 * 60 + site.booking.minLeadMinutes);
  });

  it("handles closing after midnight", () => {
    // find a weekday that closes after midnight in config
    const late = Object.entries(site.hours).find(([, h]) => h && h.close < h.open && h.close !== "00:00");
    if (!late) return;
    let d = date;
    while (weekdayOf(d) !== Number(late[0])) d = new Date(Date.parse(`${d}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
    const starts = candidateStarts(d, 30, farNow);
    expect(Math.max(...starts)).toBeGreaterThanOrEqual(1440);
    expect(formatClock(1440 + 30)).toBe("12:30 AM");
  });

  it("detects overlaps with busy intervals per barber", () => {
    const busy = [{ barberId: "ahmed", start: 780, end: 840 }];
    expect(isFree(busy, "ahmed", 750, 30)).toBe(true);
    expect(isFree(busy, "ahmed", 750, 45)).toBe(false);
    expect(isFree(busy, "ahmed", 840, 30)).toBe(true);
    expect(isFree(busy, "omar", 780, 60)).toBe(true);
  });

  it("offers bookable dates within the booking window", () => {
    const dates = bookableDates(30, farNow);
    expect(dates.length).toBeGreaterThan(0);
    expect(dates.length).toBeLessThanOrEqual(site.booking.daysAhead + 1);
  });

  it("reports open status", () => {
    const s = openStatus({ date, minutes: 13 * 60 });
    expect(s.open).toBe(true);
    const c = openStatus({ date, minutes: 9 * 60 });
    expect(c.open).toBe(false);
  });
});
