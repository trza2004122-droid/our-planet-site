/**
 * ------------------------------------------------------------------
 *  SERVICES & PRICES (EGP) — taken from the Our Planet price lists.
 * ------------------------------------------------------------------
 *  `duration` (minutes) is used to block the barber's calendar when a
 *  client books. Durations are ESTIMATES — adjust them to your real
 *  timings. Keep `id`s short, lowercase and stable once bookings exist.
 */
import { photos, type Photo } from "./images";

export type CategoryId = "packages" | "offers" | "hair" | "beard" | "skin" | "nails";

export interface Service {
  id: string;
  name: string;
  /** Arabic name as printed on the shop menu */
  ar: string;
  category: CategoryId;
  price: number;
  /** Original price, shown crossed out (offers) */
  was?: number;
  /** e.g. "per gram" */
  priceNote?: string;
  duration: number;
  description?: string;
  includes?: string[];
  image?: Photo;
  /** false = shown on the menu but not selectable for online booking */
  bookable?: boolean;
}

export interface Category {
  id: CategoryId;
  title: string;
  ar: string;
  blurb: string;
}

export const categories: Category[] = [
  { id: "packages", title: "Signature packages", ar: "الباكدجات", blurb: "Combined rituals, priced as one visit." },
  { id: "offers", title: "White Friday", ar: "عروض الوايت فرايداي", blurb: "Limited-time packages. Book while they last." },
  { id: "hair", title: "Hair", ar: "العناية بالشعر", blurb: "Cuts, styling, colour and restorative treatments." },
  { id: "beard", title: "Beard", ar: "العناية بالذقن", blurb: "Shape, condition and colour." },
  { id: "skin", title: "Skin", ar: "العناية بالبشرة", blurb: "Deep cleansing, Hydrafacial and peels." },
  { id: "nails", title: "Hands & feet", ar: "العناية بالأظافر", blurb: "Manicure and pedicure." },
];

/** Limited-time offers. Set `offersActive` to false to hide them everywhere. */
export const offersActive = true;
/** Optional last day of the offer, "YYYY-MM-DD" (Cairo time). Leave null for no end date. */
export const offersEndDate = null as string | null;

export const packages: Service[] = [
  {
    id: "our-planet",
    name: "Our Planet",
    ar: "باكدج أور بلانت",
    category: "packages",
    price: 360,
    duration: 75,
    description: "The house ritual: cut, beard and a cream bath, finished with a scrub and blow-dry.",
    includes: ["Haircut", "Beard trim", "Scrub", "Blow-dry", "Cream bath"],
    image: photos.freshFade,
  },
  {
    id: "cut-plus",
    name: "Cut+",
    ar: "باكدج كت بلس",
    category: "packages",
    price: 480,
    duration: 75,
    description: "Cut and beard, with a nourishing hot-oil bath for hair that needs it.",
    includes: ["Haircut", "Beard trim", "Oil bath"],
    image: photos.trimmer,
  },
  {
    id: "master-facial",
    name: "Master Facial",
    ar: "باكدج ماستر — تنظيف بشرة",
    category: "packages",
    price: 680,
    duration: 100,
    description: "Haircut and beard, then a full skin-cleansing facial to reset tired skin.",
    includes: ["Haircut", "Beard trim", "Skin cleansing"],
    image: photos.hotTowel,
  },
  {
    id: "master-care",
    name: "Master Care",
    ar: "باكدج ماستر — باديكير",
    category: "packages",
    price: 720,
    duration: 120,
    description: "Haircut and beard with manicure and pedicure, so you leave finished from head to toe.",
    includes: ["Haircut", "Beard trim", "Manicure", "Pedicure"],
    image: photos.sideFade,
  },
  {
    id: "ventouses-massage",
    name: "Ventouses & Massage",
    ar: "حجامة ومساج",
    category: "packages",
    price: 800,
    duration: 60,
    description: "Traditional cupping followed by a deep-tissue massage to release the week.",
    includes: ["Cupping (hijama)", "Massage"],
    image: photos.massage,
  },
  {
    id: "vip",
    name: "VIP",
    ar: "باكدج في آي بي",
    category: "packages",
    price: 1250,
    duration: 150,
    description: "Our longest chair: cut, beard, facial, pedicure and an oil bath, unhurried.",
    includes: ["Haircut", "Beard trim", "Skin cleansing", "Pedicure", "Oil bath"],
    image: photos.vintageChair,
  },
];

export const offers: Service[] = [
  {
    id: "full-planet",
    name: "Full Planet",
    ar: "الباكدج الكامل",
    category: "offers",
    price: 1500,
    was: 2500,
    duration: 180,
    description: "Everything we do, in one visit.",
    includes: [
      "Haircut",
      "Beard",
      "Cream bath",
      "Blow-dry",
      "Massage",
      "Skin finish",
      "Hydrafacial",
      "Manicure",
      "Pedicure",
      "Oil bath",
    ],
    image: photos.atWork,
  },
  {
    id: "mini-planet",
    name: "Mini Planet",
    ar: "باكدج الأساسيات",
    category: "offers",
    price: 600,
    was: 1050,
    duration: 100,
    description: "The essentials, done properly.",
    includes: ["Haircut", "Beard", "Oil bath", "Blow-dry", "Massage", "Facial"],
    image: photos.curlyCut,
  },
];

const item = (
  category: CategoryId,
  id: string,
  name: string,
  ar: string,
  price: number,
  duration: number,
  extra: Partial<Service> = {},
): Service => ({ id, name, ar, category, price, duration, ...extra });

export const menu: Service[] = [
  // Hair
  item("hair", "haircut", "Haircut", "قص شعر", 250, 45),
  item("hair", "kids-haircut", "Kids haircut", "قص شعر أطفال", 200, 30),
  item("hair", "hair-wax", "Wax", "واكس", 200, 20),
  item("hair", "curly-twist", "Curly twist", "كيرلي تويست", 220, 45),
  item("hair", "blow-dry", "Blow-dry", "سشوار", 150, 20),
  item("hair", "babyliss", "Babyliss styling", "بيبي ليس", 120, 20),
  item("hair", "thickener", "Hair thickener", "مكثف شعر", 60, 10),
  item("hair", "hair-oil-bath", "Oil bath", "حمام زيت", 200, 30),
  item("hair", "chi-repair", "CHI repair bath", "حمام ترميم CHI", 450, 45),
  item("hair", "chi-scalp", "CHI anti-dandruff oil bath", "حمام زيت للقشرة CHI", 600, 45),
  item("hair", "loreal-repair", "L'Oréal repair oil bath", "حمام زيت ترميم L'Oréal", 450, 45),
  item("hair", "olaplex", "Olaplex oil bath", "حمام زيت أولابلكس", 600, 45),
  item("hair", "hair-rinsage", "Rinsage gloss", "رينساج", 300, 30),
  item("hair", "hair-henna", "Hair henna", "حنة للشعر", 300, 45),
  item("hair", "italian-color", "Italian colour", "صبغة إيطالي", 350, 45),
  item("hair", "chi-color", "CHI colour", "صبغة CHI", 500, 60),
  item("hair", "loreal-color", "L'Oréal colour", "صبغة L'Oréal", 400, 60),
  item("hair", "silver-color", "Silver colour", "صبغة سيلفر", 1500, 120),
  item("hair", "protein", "Protein treatment", "بروتين", 100, 120, { priceNote: "per gram" }),
  item("hair", "hair-collagen", "Collagen oil bath", "حمام زيت كولاجين", 300, 30),
  item("hair", "hair-extras", "Extras", "زيادات", 120, 0, { bookable: false }),

  // Beard
  item("beard", "beard-trim", "Beard trim", "قص ذقن", 150, 20),
  item("beard", "beard-oil-bath", "Oil bath", "حمام زيت", 100, 20),
  item("beard", "beard-chi-repair", "CHI repair oil bath", "حمام زيت ترميم CHI", 200, 25),
  item("beard", "beard-chi-skin", "CHI skin oil bath", "حمام زيت للقشرة CHI", 200, 25),
  item("beard", "beard-loreal-repair", "L'Oréal repair oil bath", "حمام زيت ترميم L'Oréal", 150, 25),
  item("beard", "beard-henna", "Henna", "حنة", 150, 30),
  item("beard", "beard-rinsage", "Rinsage gloss", "رينساج", 150, 20),
  item("beard", "beard-italian-color", "Italian beard colour", "صبغة ذقن إيطالي", 175, 30),
  item("beard", "beard-chi-color", "CHI beard colour", "صبغة ذقن CHI", 200, 30),
  item("beard", "beard-loreal-color", "L'Oréal beard colour", "صبغة ذقن L'Oréal", 200, 30),
  item("beard", "beard-silver-color", "Silver beard colour", "صبغة ذقن سيلفر", 700, 60),
  item("beard", "beard-collagen", "Collagen oil bath", "حمام زيت كولاجين", 150, 20),
  item("beard", "beard-extras", "Extras", "زيادات", 60, 0, { bookable: false }),

  // Skin
  item("skin", "skin-cleansing", "Skin cleansing", "تنضيف بشرة", 450, 45),
  item("skin", "hydrafacial", "Hydrafacial", "تنضيف بشرة هايدرافيشال", 900, 60),
  item("skin", "oxygeno-diamond", "Elite Oxygeno with diamond peel", "تنضيف إيليت أوكسجينو + تقشير دايموند", 1100, 75),
  item("skin", "oxygeno-detox", "Elite Oxygeno with detox peel", "تنضيف إيليت أوكسجينو + تقشير ديتوكس", 1100, 75),
  item("skin", "oxygeno-wax", "Elite Oxygeno with peel and wax", "تنضيف إيليت أوكسجينو + تقشير وشمع", 1300, 90),
  item("skin", "nose-wax", "Nose wax", "واكس الأنف", 50, 10),
  item("skin", "ear-wax", "Ear wax", "واكس الأذن", 50, 10),
  item("skin", "full-wax", "Full face wax", "واكس كامل", 170, 30),

  // Hands & feet
  item("nails", "manicure", "Manicure", "مانيكير يد", 200, 30),
  item("nails", "pedicure", "Pedicure", "باديكير قدم", 300, 45),
];

export const laserNote = "Laser hair removal is also available. Ask us on WhatsApp for a consultation.";

const offerExpired = () => {
  if (!offersEndDate) return false;
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
  return today > offersEndDate;
};

export const activeOffers = (): Service[] => (offersActive && !offerExpired() ? offers : []);

/** Every service a client can pick in the booking form. */
export const bookableServices = (): Service[] =>
  [...activeOffers(), ...packages, ...menu].filter((s) => s.bookable !== false);

export const findService = (id: string | null | undefined) =>
  id ? bookableServices().find((s) => s.id === id) : undefined;

export const formatPrice = (n: number) => `${n.toLocaleString("en-US")} EGP`;

export const formatDuration = (min: number) => {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};
