import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { testimonials, testimonialsAreSamples } from "@/data/content";
import { usePrefersReducedMotion } from "@/hooks/useMedia";

const AUTO_MS = 8000;

/** Quote slider: arrows, keyboard, swipe, and a gentle auto-advance that pauses on hover/focus. */
export function Testimonials() {
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const reduced = usePrefersReducedMotion();
  const count = testimonials.length;

  const go = useCallback(
    (step: number) => setState(([i]) => [(i + step + count) % count, step]),
    [count],
  );

  useEffect(() => {
    if (paused || reduced) return;
    const id = setTimeout(() => go(1), AUTO_MS);
    return () => clearTimeout(id);
  }, [index, paused, reduced, go]);

  // Sample reviews never reach the live site (see testimonialsAreSamples in data/content.ts).
  if (!count || (testimonialsAreSamples && import.meta.env.PROD)) return null;
  const t = testimonials[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-labelledby="reviews-title"
      className="container-x relative py-28 sm:py-40"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
    >
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <h2 id="reviews-title" className="text-sm text-ash">
            What clients say
          </h2>
          <p className="mt-2 text-bone/40" aria-live="off">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </p>
        </div>

        <div className="lg:col-span-9">
          <div className="relative min-h-[17rem] sm:min-h-[19rem]" aria-live={paused ? "polite" : "off"}>
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.figure
                key={index}
                custom={dir}
                drag={reduced ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.25}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) go(1);
                  else if (info.offset.x > 70) go(-1);
                }}
                data-cursor="Drag"
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: reduced ? 0 : d * 60, filter: "blur(8px)" }),
                  center: { opacity: 1, x: 0, filter: "blur(0px)" },
                  exit: (d: number) => ({ opacity: 0, x: reduced ? 0 : d * -60, filter: "blur(8px)" }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="touch-pan-y"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
              >
                <blockquote className="font-display text-[clamp(1.8rem,3.8vw,3.6rem)] italic leading-[1.12] text-bone [font-variation-settings:'opsz'_60]">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-4 text-bone/80">
                  <span aria-hidden="true" className="h-px w-10 bg-gold" />
                  <span>
                    {t.name}
                    <span className="text-ash">, {t.detail}</span>
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous review"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-silver/25 text-bone transition-colors hover:border-gold hover:text-gold-hi"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next review"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-silver/25 text-bone transition-colors hover:border-gold hover:text-gold-hi"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="ml-4 flex flex-1 gap-1.5" aria-hidden="true">
              {testimonials.map((_, i) => (
                <span key={i} className="relative h-px flex-1 overflow-hidden bg-silver/20">
                  {i === index && (
                    <motion.span
                      key={`${index}-${paused}`}
                      className="absolute inset-0 origin-left bg-gold-hi"
                      initial={{ scaleX: paused || reduced ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: paused || reduced ? 0 : AUTO_MS / 1000, ease: "linear" }}
                    />
                  )}
                  {i < index && <span className="absolute inset-0 bg-silver/50" />}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
