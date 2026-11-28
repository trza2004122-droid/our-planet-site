/**
 * Photography. All images are served from Unsplash's CDN (free licence),
 * cropped server-side to the ratio given here.
 * Replace any entry with your own photos: put files in /public/images and
 * use `local("/images/your-photo.jpg", "description", 4 / 5)` instead.
 */

export interface Photo {
  src: string;
  /** Optional responsive srcset */
  srcSet?: string;
  alt: string;
  /** width / height, used to reserve space and lay out the masonry grid */
  ratio: number;
}

const WIDTHS = [480, 800, 1200, 1800];

export const unsplash = (id: string, alt: string, ratio: number, crop = "entropy"): Photo => {
  const url = (w: number) =>
    `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=${crop}&q=70&w=${w}&h=${Math.round(w / ratio)}`;
  return {
    src: url(1200),
    srcSet: WIDTHS.map((w) => `${url(w)} ${w}w`).join(", "),
    alt,
    ratio,
  };
};

export const local = (src: string, alt: string, ratio: number): Photo => ({ src, alt, ratio });

export const photos = {
  heroBeard: unsplash("photo-1503951914875-452162b0f3f1", "Barber trimming a client's beard with scissors", 9 / 16, "faces"),
  razorFade: unsplash("photo-1599351431202-1e0f0137899a", "Straight-razor line-up on a skin fade", 4 / 5),
  toolsFlatlay: unsplash("photo-1621605815971-fbc98d665033", "Clippers, scissors, comb and pomade laid out on black", 4 / 5),
  shopInterior: unsplash("photo-1585747860715-2ba37e788b70", "Barber chairs and lit mirrors along a brick wall", 3 / 2),
  topCut: unsplash("photo-1622286342621-4bd786c2447c", "Barber cutting textured hair on top", 4 / 5),
  freshFade: unsplash("photo-1622296089863-eb7fc530daa8", "Client with a fresh skin fade", 4 / 5),
  hotTowel: unsplash("photo-1517832606299-7ae9b720a186", "Client reclined for a hot-towel shave", 3 / 2),
  atWork: unsplash("photo-1605497788044-5a32c7078486", "Barber finishing a client's cut", 4 / 5),
  curlyCut: unsplash("photo-1567894340315-735d7c361db0", "Shaping curly hair with clippers", 4 / 5),
  beardRazor: unsplash("photo-1532710093739-9470acff878f", "Beard detailed with a razor", 3 / 2),
  trimmer: unsplash("photo-1622287162716-f311baa1a2b8", "Detail work with a trimmer", 4 / 5),
  sideFade: unsplash("photo-1593702275687-f8b402bf1fb5", "Side view of a fade being cut", 4 / 5),
  clipperCase: unsplash("photo-1621607512214-68297480165e", "Professional clippers in their case", 3 / 2),
  scissorCut: unsplash("photo-1590540179852-2110a54f813a", "Scissor cut on longer hair", 4 / 5),
  vintageChair: unsplash("photo-1512690459411-b9245aed614b", "Leather barber chair", 4 / 5),
  curlyTop: unsplash("photo-1534297635766-a262cdcb8ee4", "Barber working on a curly top", 3 / 2),
  beardTrim: unsplash("photo-1599011176306-4a96f1516d4d", "Full beard trimmed with clippers", 4 / 5),
  massage: unsplash("photo-1600334089648-b0d9d3028eb2", "Hot stone massage treatment", 3 / 2),
};
