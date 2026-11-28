/** Builds an .ics calendar file for a confirmed booking (client-side only). */
import { site, fullAddress } from "@/config/site";
import { addDays } from "./time";

const pad = (n: number) => String(n).padStart(2, "0");

/** Local Cairo wall-clock time for an offset on a business date, as ICS "YYYYMMDDTHHMMSS" */
const icsLocal = (date: string, offset: number) => {
  const day = addDays(date, Math.floor(offset / 1440));
  const m = offset % 1440;
  return `${day.replace(/-/g, "")}T${pad(Math.floor(m / 60))}${pad(m % 60)}00`;
};

const escape = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

export function buildIcs(opts: {
  reference: string;
  title: string;
  date: string;
  start: number;
  duration: number;
  description: string;
}) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Our Planet Barbershop//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${opts.reference}@ourplanet-barbershop`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${site.timezone}:${icsLocal(opts.date, opts.start)}`,
    `DTEND;TZID=${site.timezone}:${icsLocal(opts.date, opts.start + opts.duration)}`,
    `SUMMARY:${escape(opts.title)}`,
    `DESCRIPTION:${escape(opts.description)}`,
    `LOCATION:${escape(fullAddress)}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT1H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Your Our Planet appointment is in 1 hour",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export function downloadIcs(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
