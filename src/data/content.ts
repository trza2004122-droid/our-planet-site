import { photos, type Photo } from "./images";

/* ------------------------------------------------------------------
 *  GALLERY — replace with your own work as soon as you have photos.
 * ------------------------------------------------------------------ */
export type GalleryTag = "Cuts" | "Beard" | "Care" | "Shop";

export interface GalleryItem {
  photo: Photo;
  tag: GalleryTag;
  caption: string;
}

export const gallery: GalleryItem[] = [
  { photo: photos.shopInterior, tag: "Shop", caption: "Chairs and lit mirrors" },
  { photo: photos.razorFade, tag: "Cuts", caption: "Razor line-up on a skin fade" },
  { photo: photos.beardTrim, tag: "Beard", caption: "Full beard, shaped and lined" },
  { photo: photos.toolsFlatlay, tag: "Shop", caption: "Tools of the trade" },
  { photo: photos.freshFade, tag: "Cuts", caption: "Fresh skin fade" },
  { photo: photos.hotTowel, tag: "Care", caption: "Hot-towel shave" },
  { photo: photos.topCut, tag: "Cuts", caption: "Texture, cut by hand" },
  { photo: photos.heroBeard, tag: "Beard", caption: "Scissor work on a full beard" },
  { photo: photos.curlyCut, tag: "Cuts", caption: "Shaping curls" },
  { photo: photos.vintageChair, tag: "Shop", caption: "The chair" },
  { photo: photos.sideFade, tag: "Cuts", caption: "Fade, side view" },
  { photo: photos.massage, tag: "Care", caption: "Hot stone massage" },
  { photo: photos.trimmer, tag: "Cuts", caption: "Trimmer detailing" },
  { photo: photos.beardRazor, tag: "Beard", caption: "Razor work on the beard line" },
  { photo: photos.scissorCut, tag: "Cuts", caption: "Scissor cut on longer hair" },
  { photo: photos.clipperCase, tag: "Shop", caption: "Clippers, cased and ready" },
];

/* ------------------------------------------------------------------
 *  TESTIMONIALS — SAMPLE TEXT. Replace with real reviews from your
 *  clients (e.g. copied with permission from Google reviews) before
 *  launch. Publishing invented reviews misleads customers.
 * ------------------------------------------------------------------ */
/**
 * While this is true, the reviews below are only shown in local development
 * (npm run dev), never on the live site. Set it to false once you've replaced
 * them with real client reviews.
 */
export const testimonialsAreSamples = true;

export interface Testimonial {
  quote: string;
  name: string;
  detail: string;
}

export const testimonials: Testimonial[] = [
  {
    quote: "I booked the VIP package on a Thursday night and walked out a different person. Nobody rushed me once.",
    name: "Karim S.",
    detail: "VIP package",
  },
  {
    quote: "Ahmed asked how I style my hair before he touched it. First fade in years that grew out properly.",
    name: "Mostafa A.",
    detail: "Haircut",
  },
  {
    quote: "Mahmoud's hot-towel beard shape is the reason I drive to Heliopolis.",
    name: "Hassan M.",
    detail: "Beard trim",
  },
  {
    quote: "Booked online, got a time, sat down at that time. That alone is rare in Cairo.",
    name: "Ziad K.",
    detail: "Cut+ package",
  },
  {
    quote: "Did the Hydrafacial after my cut. My skin hasn't looked this clear in a long time.",
    name: "Amr F.",
    detail: "Hydrafacial",
  },
];

/* ------------------------------------------------------------------ */
export const principles = [
  {
    title: "Precision",
    text: "Every cut starts with a consultation and ends with a mirror check from every angle. We work to the millimetre because you notice the millimetre.",
  },
  {
    title: "Ritual",
    text: "Hot towels, oil baths, a proper rinse. The steps between the cut and the finish are where a haircut becomes an hour you look forward to.",
  },
  {
    title: "Hospitality",
    text: "Your time is booked, so it's kept. Coffee is on, the chair is clean, and nobody hurries you out of it.",
  },
];
