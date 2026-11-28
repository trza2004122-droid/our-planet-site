import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAppState } from "@/context/AppState";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { wordmarkSrc } from "@/lib/asset";

const KEY = "op-intro-seen";

const seenThisSession = () => {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Brand intro, shown once per browser session: the wordmark is drawn on
 * by a moving edge of light, then the screen lifts like a curtain.
 */
export function Loader() {
  const { setIntroDone } = useAppState();
  const reduced = usePrefersReducedMotion();
  const [show, setShow] = useState(() => !seenThisSession());

  useEffect(() => {
    if (!show) {
      setIntroDone(true);
      return;
    }
    const root = document.documentElement;
    root.style.overflow = "hidden";
    let cancelled = false;
    (async () => {
      const minimum = wait(reduced ? 400 : 1900);
      const ready = Promise.all([document.fonts?.ready ?? Promise.resolve(), minimum]);
      await Promise.race([ready, wait(4000)]);
      if (cancelled) return;
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        /* private mode — the intro simply plays again next time */
      }
      setShow(false);
      setIntroDone(true);
      root.style.overflow = "";
    })();
    return () => {
      cancelled = true;
      root.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="loader"
          role="status"
          aria-label="Loading Our Planet Barbershop"
          className="fixed inset-0 z-[150] flex items-center justify-center bg-ink"
          exit={reduced ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: reduced ? 0.3 : 1.05, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* backlight */}
          <motion.div
            aria-hidden="true"
            className="absolute h-[70vh] w-[42vh] rounded-full bg-[radial-gradient(closest-side,rgba(236,216,160,0.18),transparent)] blur-2xl"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
          />
          <div className="relative w-[min(72vw,440px)]">
            <motion.div
              initial={reduced ? { opacity: 0 } : { clipPath: "inset(0% 100% 0% 0%)", filter: "blur(6px)" }}
              animate={reduced ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)", filter: "blur(0px)" }}
              transition={{ duration: 1.5, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
              className="relative aspect-[652/434]"
            >
              <img src={wordmarkSrc} alt="" className="h-full w-full object-contain" />
              {!reduced && (
                <motion.span
                  aria-hidden="true"
                  className="wordmark-sheen absolute inset-0"
                  initial={{ backgroundPosition: "130% 0" }}
                  animate={{ backgroundPosition: "-60% 0" }}
                  transition={{ duration: 1.3, delay: 1.1, ease: "easeInOut" }}
                />
              )}
            </motion.div>
            <motion.div
              aria-hidden="true"
              className="mx-auto mt-6 h-px w-full origin-left bg-[linear-gradient(90deg,transparent,#ecd8a0,transparent)]"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduced ? 0.3 : 1.9, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
            />
            <motion.p
              className="mt-5 text-center text-[0.8rem] text-ash wide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9, duration: 0.8 }}
            >
              Heliopolis, Cairo
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
