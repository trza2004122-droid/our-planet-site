/**
 * ------------------------------------------------------------------
 *  OUR PLANET BARBERSHOP — business details
 * ------------------------------------------------------------------
 *  Edit this file to change contact numbers, address, opening hours,
 *  social links and booking rules. It is also read at build time to
 *  generate the Google structured data (JSON-LD), so keep it free of
 *  browser-only code.
 */

export type DayHours = { open: string; close: string } | null; // "HH:mm" 24h, null = closed

export interface Phone {
  label: string;
  display: string;
  /** E.164 format used for tel: links */
  e164: string;
}

export const site = {
  name: "Our Planet Barbershop",
  shortName: "Our Planet",
  headline: "Your style. Your planet.",
  tagline: "More than a haircut. It's an experience.",
  description:
    "Our Planet is a premium barbershop on Mohamed Farid Street, Heliopolis. Precision cuts, beard work, skin care, hammam-style oil baths and full grooming packages. Book your chair online.",

  address: {
    street: "46 Mohamed Farid Street",
    area: "Heliopolis",
    city: "Cairo",
    country: "Egypt",
    countryCode: "EG",
  },
  /** Text used for the embedded Google map and the "Get directions" link */
  mapQuery: "46 Mohamed Farid Street, Heliopolis, Cairo, Egypt",

  phones: [
    { label: "Reception", display: "02 2241 9021", e164: "+20222419021" },
    { label: "Mobile", display: "0101 046 6214", e164: "+201010466214" },
    { label: "Mobile", display: "0106 077 5666", e164: "+201060775666" },
    { label: "Mobile", display: "0150 995 1919", e164: "+201509951919" },
    { label: "Mobile", display: "0122 288 2808", e164: "+201222882808" },
  ] as Phone[],

  /** WhatsApp number in international format, digits only (Egypt = 20) */
  whatsapp: "201010466214",

  /**
   * Social profiles. Leave a value empty ("") to hide that link.
   * Instagram handle taken from the QR label on the shop flyer
   * (OURPLANET.BARBERSHOP) — confirm before launch.
   */
  social: {
    instagram: "https://www.instagram.com/ourplanet.barbershop/",
    facebook: "",
    tiktok: "",
  },

  timezone: "Africa/Cairo",

  /**
   * Optional hero video shown inside the mirror (muted, looping).
   * Put an MP4 in /public/media and set e.g. "/media/hero.mp4".
   * Leave empty to use the hero photograph.
   */
  heroVideo: "",

  /**
   * Opening hours, 0 = Sunday … 6 = Saturday.
   * A closing time earlier than the opening time means "after midnight".
   * PLACEHOLDER HOURS — replace with the shop's real schedule.
   */
  hours: {
    0: { open: "12:00", close: "00:00" },
    1: { open: "12:00", close: "00:00" },
    2: { open: "12:00", close: "00:00" },
    3: { open: "12:00", close: "00:00" },
    4: { open: "12:00", close: "01:00" },
    5: { open: "14:00", close: "01:00" },
    6: { open: "12:00", close: "00:00" },
  } as Record<number, DayHours>,

  booking: {
    /** Minutes between bookable start times */
    step: 30,
    /** How many days ahead customers can book */
    daysAhead: 14,
    /** Hide start times sooner than this many minutes from now */
    minLeadMinutes: 30,
  },
} as const;

export type Site = typeof site;

export const fullAddress = `${site.address.street}, ${site.address.area}, ${site.address.city}`;

export const whatsappLink = (message?: string) =>
  `https://wa.me/${site.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

export const directionsLink = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.mapQuery)}`;

export const mapEmbedSrc = `https://www.google.com/maps?q=${encodeURIComponent(site.mapQuery)}&z=16&output=embed`;

export const primaryPhone = site.phones[1];
