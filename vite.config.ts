/// <reference types="vitest/config" />
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";
import { site } from "./src/config/site.ts";

const ROUTES = ["/", "/about", "/services", "/gallery", "/team", "/book", "/contact"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Structured data for Google (LocalBusiness → BarberShop), generated from src/config/site.ts */
function structuredData(base: string) {
  const hours = Object.entries(site.hours)
    .filter(([, h]) => h)
    .map(([day, h]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DAY_NAMES[Number(day)]}`,
      opens: h!.open,
      closes: h!.close === "00:00" ? "23:59" : h!.close,
    }));
  const sameAs = Object.values(site.social).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "BarberShop",
    name: site.name,
    description: site.description,
    url: `${base}/`,
    image: `${base}/brand/og-image.jpg`,
    logo: `${base}/brand/icon-512.png`,
    telephone: site.phones[0].e164,
    priceRange: "EGP 50 – 2,500",
    currenciesAccepted: "EGP",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.area,
      addressRegion: site.address.city,
      addressCountry: site.address.countryCode,
    },
    openingHoursSpecification: hours,
    ...(sameAs.length ? { sameAs } : {}),
  };
}

function seo(siteUrl: string): Plugin {
  const base = siteUrl.replace(/\/+$/, "");
  return {
    name: "our-planet-seo",
    transformIndexHtml(html) {
      const jsonLd = JSON.stringify(structuredData(base)).replace(/</g, "\\u003c");
      return html
        .replaceAll("__SITE_URL__", base)
        .replace("<!--JSON_LD-->", `<script type="application/ld+json">${jsonLd}</script>`);
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
      });
      const today = new Date().toISOString().slice(0, 10);
      const urls = ROUTES.map(
        (r) => `  <url><loc>${base}${r === "/" ? "/" : r}</loc><lastmod>${today}</lastmod></url>`,
      ).join("\n");
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = env.VITE_SITE_URL || "https://our-planet-barbershop.vercel.app";
  if (command === "build" && !env.VITE_SITE_URL) {
    console.warn(
      "\n[our-planet] VITE_SITE_URL is not set — canonical links, sitemap and social previews will use " +
        `${siteUrl}. Set it to your real domain in .env or your hosting dashboard.\n`,
    );
  }
  return {
    // "/" for Vercel/Netlify; the GitHub Pages workflow sets BASE_PATH=/<repo-name>/
    base: process.env.BASE_PATH || env.BASE_PATH || "/",
    plugins: [react(), tailwindcss(), seo(siteUrl)],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    // Tailwind runs through its Vite plugin; an inline (empty) PostCSS config stops Vite
    // from picking up a postcss.config file from a parent folder.
    css: { postcss: { plugins: [] } },
    build: {
      target: "es2022",
      chunkSizeWarningLimit: 1200,
    },
    server: { port: 5173 },
    preview: { port: 4173 },
    test: { environment: "node" },
  };
});
