import { useEffect, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ScrollTrigger } from "@/lib/gsap";
import { usePageMeta } from "@/hooks/usePageMeta";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { Footer } from "./Footer";
import { wordmarkSrc } from "@/lib/asset";

const ease = [0.76, 0, 0.24, 1] as const;

interface Props {
  title: string;
  description: string;
  path: string;
  children: ReactNode;
}

/**
 * Wraps every route: sets meta tags, renders the footer and plays the
 * curtain transition (a charcoal panel rises to cover the old page, then
 * lifts away from the new one).
 */
export function Page({ title, description, path, children }: Props) {
  usePageMeta(title, description, path);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    // Layout settles after fonts/images; recompute scroll-trigger positions.
    const t = setTimeout(() => ScrollTrigger.refresh(), 450);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <motion.main
        id="main"
        tabIndex={-1}
        className="relative outline-none"
        initial={reduced ? { opacity: 0 } : false}
        animate={{ opacity: 1 }}
        exit={reduced ? { opacity: 0 } : { opacity: 1 }}
        transition={{ duration: reduced ? 0.25 : 0.9 }}
      >
        {children}
      </motion.main>
      <Footer />

      {!reduced && (
        <>
          {/* covers the page on exit */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[90] bg-char"
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(100% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 0.75, ease }}
          >
            <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#ecd8a0,transparent)]" />
          </motion.div>
          {/* lifts off the new page on enter */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-char"
            initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.85, ease, delay: 0.1 }}
          >
            <img src={wordmarkSrc} alt="" className="w-[min(40vw,220px)] opacity-80" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,#ecd8a0,transparent)]" />
          </motion.div>
        </>
      )}
    </>
  );
}
