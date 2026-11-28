/**
 * URL of a file in /public that works both at a domain root (Vercel) and
 * under a sub-folder (GitHub Pages, e.g. /our-planet-site/).
 */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

export const wordmarkSrc = asset("brand/wordmark.png");
