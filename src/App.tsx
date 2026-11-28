import { lazy, Suspense, useCallback, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Cursor } from "@/components/motion/Cursor";
import { Navbar } from "@/components/layout/Navbar";
import { Loader } from "@/components/layout/Loader";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { useAppState } from "@/context/AppState";
import Home from "@/pages/Home";

const pages = {
  about: () => import("@/pages/About"),
  services: () => import("@/pages/Services"),
  gallery: () => import("@/pages/Gallery"),
  team: () => import("@/pages/Team"),
  book: () => import("@/pages/Book"),
  contact: () => import("@/pages/Contact"),
  notFound: () => import("@/pages/NotFound"),
};

const About = lazy(pages.about);
const Services = lazy(pages.services);
const Gallery = lazy(pages.gallery);
const Team = lazy(pages.team);
const Book = lazy(pages.book);
const Contact = lazy(pages.contact);
const NotFound = lazy(pages.notFound);

export default function App() {
  const location = useLocation();
  const { lenis } = useAppState();

  // Warm the other routes once the first page is idle, so transitions never wait on the network.
  useEffect(() => {
    const warm = () => Object.values(pages).forEach((load) => void load());
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(warm, { timeout: 4000 });
    else setTimeout(warm, 2500);
  }, []);

  const resetScroll = useCallback(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
  }, [lenis]);

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[300] -translate-y-24 rounded-full bg-gold-hi px-5 py-3 text-sm font-medium text-ink transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <Loader />
      <ScrollProgress />
      <Navbar />

      <AnimatePresence mode="wait" onExitComplete={resetScroll}>
        <Suspense key={location.pathname} fallback={<div className="min-h-screen bg-char" />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/team" element={<Team />} />
            <Route path="/book" element={<Book />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AnimatePresence>

      <Cursor />
      <div aria-hidden="true" className="grain" />
    </>
  );
}
