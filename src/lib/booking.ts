/**
 * Booking API — talks to Supabase through two database functions
 * (see supabase/schema.sql). Only the public publishable/anon key is used
 * in the browser; the bookings table itself is not readable by visitors.
 *
 * When VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are missing, the site
 * runs in "whatsapp" mode: the form sends the request via WhatsApp and
 * never claims a booking was saved.
 */
import { overlaps, type Interval } from "./time";

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, "");
const SUPABASE_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ||
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined);

export type BookingMode = "online" | "whatsapp";
export const bookingMode: BookingMode = SUPABASE_URL && SUPABASE_KEY ? "online" : "whatsapp";

export interface BusyInterval extends Interval {
  barberId: string;
}

export interface BookingRequest {
  serviceId: string;
  serviceName: string;
  price: number;
  duration: number;
  /** barber id or "any" */
  barberId: string;
  /** business date "YYYY-MM-DD" */
  date: string;
  /** minutes from the business date's 00:00 */
  start: number;
  name: string;
  phone: string;
  notes?: string;
}

export interface BookingConfirmation {
  reference: string;
  barberId: string;
}

export type BookingErrorCode =
  | "SLOT_TAKEN"
  | "SLOT_IN_PAST"
  | "INVALID"
  | "TOO_MANY_BOOKINGS"
  | "NETWORK"
  | "NOT_CONFIGURED"
  | "UNKNOWN";

export class BookingError extends Error {
  code: BookingErrorCode;
  constructor(code: BookingErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.name = "BookingError";
  }
}

const KNOWN: Record<string, BookingErrorCode> = {
  SLOT_TAKEN: "SLOT_TAKEN",
  SLOT_IN_PAST: "SLOT_IN_PAST",
  TOO_FAR_AHEAD: "INVALID",
  INVALID_NAME: "INVALID",
  INVALID_PHONE: "INVALID",
  INVALID_SERVICE: "INVALID",
  INVALID_BARBER: "INVALID",
  INVALID_TIME: "INVALID",
  INVALID_NOTES: "INVALID",
  TOO_MANY_BOOKINGS: "TOO_MANY_BOOKINGS",
};

async function rpc<T>(fn: string, args: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_KEY) throw new BookingError("NOT_CONFIGURED");
  const headers: Record<string, string> = {
    apikey: SUPABASE_KEY,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  // Legacy anon keys are JWTs and go in the Authorization header too.
  if (SUPABASE_KEY.startsWith("eyJ")) headers.Authorization = `Bearer ${SUPABASE_KEY}`;

  let res: Response;
  try {
    res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers,
      body: JSON.stringify(args),
      signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new BookingError("NETWORK");
  }

  if (!res.ok) {
    let message = "";
    try {
      const body = (await res.json()) as { message?: string; code?: string };
      message = body.message ?? "";
      if (body.code === "23P01") throw new BookingError("SLOT_TAKEN");
    } catch (e) {
      if (e instanceof BookingError) throw e;
    }
    const code = KNOWN[message.trim()] ?? (res.status >= 500 ? "NETWORK" : "UNKNOWN");
    throw new BookingError(code, message);
  }
  return (await res.json()) as T;
}

interface BusyRow {
  barber_id: string;
  start_min: number;
  end_min: number;
}

/** Busy intervals for every barber on a business date (no personal data). */
export async function fetchBusy(date: string, signal?: AbortSignal): Promise<BusyInterval[]> {
  const rows = await rpc<BusyRow[]>("get_busy_slots", { p_date: date }, signal);
  return rows.map((r) => ({ barberId: r.barber_id, start: r.start_min, end: r.end_min }));
}

export async function createBooking(req: BookingRequest): Promise<BookingConfirmation> {
  const result = await rpc<{ reference: string; barber_id: string }>("create_booking", {
    p_service_id: req.serviceId,
    p_service_name: req.serviceName,
    p_price: req.price,
    p_duration: req.duration,
    p_barber_id: req.barberId,
    p_date: req.date,
    p_start_min: req.start,
    p_name: req.name,
    p_phone: req.phone,
    p_notes: req.notes || null,
  });
  return { reference: result.reference, barberId: result.barber_id };
}

/** Is a barber free for [start, start + duration)? */
export const isFree = (busy: BusyInterval[], barberId: string, start: number, duration: number) =>
  !busy.some((b) => b.barberId === barberId && overlaps(b, { start, end: start + duration }));

/* ------------------------------------------------------------------ */

/** Accepts Egyptian mobiles (01x…) or international numbers (+…). Returns E.164 or null. */
export const normalizePhone = (raw: string): string | null => {
  const cleaned = raw.replace(/[\s\-().]/g, "");
  const digits = cleaned.replace(/^\+/, "");
  if (!/^\d+$/.test(digits)) return null;
  if (/^01[0125]\d{8}$/.test(digits)) return `+20${digits.slice(1)}`;
  if (/^201[0125]\d{8}$/.test(digits)) return `+${digits}`;
  if (cleaned.startsWith("+") && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  if (cleaned.startsWith("00") && digits.length >= 10 && digits.length <= 17) return `+${digits.slice(2)}`;
  return null;
};

export const errorMessage = (code: BookingErrorCode) => {
  switch (code) {
    case "SLOT_TAKEN":
      return "That time was just booked by someone else. Pick another time below.";
    case "SLOT_IN_PAST":
      return "That time has already passed. Pick a later time.";
    case "TOO_MANY_BOOKINGS":
      return "This phone number already has 3 upcoming bookings. Call or WhatsApp us to change one.";
    case "INVALID":
      return "Some details weren't accepted. Check your name and phone number and try again.";
    case "NETWORK":
      return "We couldn't reach the booking system. Check your connection and try again, or book on WhatsApp.";
    case "NOT_CONFIGURED":
      return "Online booking isn't connected yet. Send your request on WhatsApp instead.";
    default:
      return "Something went wrong while booking. Try again, or book on WhatsApp.";
  }
};
