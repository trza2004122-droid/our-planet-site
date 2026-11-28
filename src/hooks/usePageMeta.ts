import { useEffect } from "react";

const SITE_URL = (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, "") ?? "";

function setMeta(selector: string, attr: "content" | "href", value: string) {
  const el = document.head.querySelector<HTMLMetaElement | HTMLLinkElement>(selector);
  if (el) el.setAttribute(attr, value);
}

/** Per-route <title>, description, canonical and Open Graph tags. */
export function usePageMeta(title: string, description: string, path: string) {
  useEffect(() => {
    const full = path === "/" ? title : `${title} — Our Planet Barbershop`;
    document.title = full;
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", full);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[name="twitter:title"]', "content", full);
    setMeta('meta[name="twitter:description"]', "content", description);
    const origin = SITE_URL || window.location.origin + import.meta.env.BASE_URL.replace(/\/+$/, "");
    setMeta('link[rel="canonical"]', "href", `${origin}${path}`);
    setMeta('meta[property="og:url"]', "content", `${origin}${path}`);
  }, [title, description, path]);
}
