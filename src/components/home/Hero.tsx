import { useLayoutEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { gsap } from "@/lib/gsap";
import { useAppState } from "@/context/AppState";
import { useFinePointer, usePrefersReducedMotion } from "@/hooks/useMedia";
import { statusLabel, useOpenStatus } from "@/hooks/useOpenStatus";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/Button";
import { Img } from "@/components/ui/Img";
import { photos } from "@/data/images";
import { site } from "@/config/site";

const expo = [0.16, 1, 0.3, 1] as const;

/**
 * The opening scene: the shop's backlit oval mirror, lit up like it is
 * switched on, with the headline set across it. Scrolling pushes the two
 * lines apart and draws you toward the glass.
 */
export function Hero() {
  const { introDone } = useAppState();
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  const section = useRef<HTMLElement>(null);
  const status = useOpenStatus();
  const play = introDone;
  const d = 0.35; // base delay after the curtain/loader lifts

  // Pointer-driven tilt of the mirror and drift of the wall light
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-0.5, 0.5], [5, -5]), { stiffness: 60, damping: 16 });
  const ry = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), { stiffness: 60, damping: 16 });
  const lightX = useSpring(useTransform(px, [-0.5, 0.5], ["38%", "62%"]), { stiffness: 40, damping: 20 });
  const lightY = useSpring(useTransform(py, [-0.5, 0.5], ["40%", "56%"]), { stiffness: 40, damping: 20 });
  const wallLight = useTransform(
    [lightX, lightY],
    ([x, y]) => `radial-gradient(60vmax 50vmax at ${x} ${y}, rgba(200,161,90,0.13), rgba(0,0,0,0) 60%)`,
  );

  useLayoutEffect(() => {
    if (reduced || !section.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom top", scrub: true },
      });
      tl.to("[data-line='1']", { xPercent: -16, ease: "none" }, 0)
        .to("[data-line='2']", { xPercent: 16, ease: "none" }, 0)
        .to("[data-mirror]", { scale: 1.14, yPercent: 6, ease: "none" }, 0)
        .to("[data-photo]", { scale: 1.16, ease: "none" }, 0)
        .to("[data-fade]", { opacity: 0, y: -60, ease: "none" }, 0);
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={section}
      aria-labelledby="hero-title"
      className="relative isolate h-[100svh] min-h-[620px] overflow-hidden"
      onPointerMove={(e) => {
        if (!fine || reduced) return;
        px.set(e.clientX / window.innerWidth - 0.5);
        py.set(e.clientY / window.innerHeight - 0.5);
      }}
    >
      {/* light thrown on the wall by the mirror's backlight */}
      <motion.div aria-hidden="true" className="absolute inset-0 -z-10" style={{ backgroundImage: wallLight }} />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-ink to-transparent" />

      {/* THE MIRROR */}
      <div className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 [perspective:1400px]">
        <div data-mirror className="relative h-[min(60svh,560px)] w-[min(60vw,330px)] sm:h-[min(70svh,700px)] sm:w-[min(38vw,400px)] lg:h-[min(76svh,780px)] lg:w-[min(30vw,440px)]">
          <motion.div className="absolute inset-0" style={reduced ? undefined : { rotateX: rx, rotateY: ry }}>
            <motion.div
              aria-hidden="true"
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: play ? 1 : 0 }}
              transition={{ duration: 2.4, delay: d + 0.5 }}
            >
              <div className="mirror-halo" />
            </motion.div>

            {/* the backlight glow lives on its own layer so the reveal mask doesn't clip it */}
            <motion.div
              aria-hidden="true"
              className="mirror-glow absolute inset-0 rounded-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: play ? 1 : 0 }}
              transition={{ duration: 1.8, delay: d + 0.7 }}
            />

            <motion.div
              className="absolute inset-0 overflow-hidden rounded-full bg-char"
              initial={{ clipPath: "inset(50% 0% 50% 0% round 999px)" }}
              animate={{ clipPath: play ? "inset(0% 0% 0% 0% round 999px)" : "inset(50% 0% 50% 0% round 999px)" }}
              transition={{ duration: reduced ? 0.3 : 1.6, ease: [0.76, 0, 0.24, 1], delay: d }}
            >
              <motion.div
                className="absolute inset-0"
                initial={{ scale: reduced ? 1 : 1.35 }}
                animate={{ scale: play ? 1 : 1.35 }}
                transition={{ duration: 2.6, ease: expo, delay: d }}
              >
                {site.heroVideo ? (
                  <video
                    data-photo
                    className="h-full w-full object-cover"
                    src={site.heroVideo}
                    poster={photos.heroBeard.src}
                    autoPlay={!reduced}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-hidden="true"
                  />
                ) : (
                  <Img
                    data-photo
                    photo={photos.heroBeard}
                    priority
                    sizes="(min-width:1024px) 30vw, 60vw"
                    className="h-full w-full object-cover object-[50%_30%]"
                  />
                )}
              </motion.div>
              <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.25),rgba(0,0,0,0)_35%,rgba(0,0,0,0.55))]" />
            </motion.div>

            <motion.div
              aria-hidden="true"
              className="mirror-rim rounded-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: play ? 1 : 0 }}
              transition={{ duration: 1.2, delay: d + 1 }}
            />
          </motion.div>
        </div>
      </div>

      {/* HEADLINE */}
      <h1 id="hero-title" className="sr-only">
        {site.headline} {site.tagline}
      </h1>
      <div aria-hidden="true" className="container-x pointer-events-none absolute inset-x-0 top-[17%] sm:top-[16%]">
        <div data-line="1">
          <SplitReveal
            text="YOUR STYLE."
            trigger="mount"
            play={play}
            delay={d + 0.25}
            stagger={0.09}
            className="display block text-[12.4vw] text-bone sm:text-[clamp(4rem,11vw,13rem)] [text-shadow:0_2px_40px_rgba(0,0,0,0.45)]"
          />
        </div>
      </div>
      <div aria-hidden="true" className="container-x pointer-events-none absolute inset-x-0 top-[61%] sm:top-auto sm:bottom-[24%]">
        <div data-line="2" className="text-right">
          <SplitReveal
            text="YOUR PLANET."
            trigger="mount"
            play={play}
            delay={d + 0.45}
            stagger={0.09}
            className="display block text-[12.4vw] text-bone sm:text-[clamp(4rem,11vw,13rem)] [text-shadow:0_2px_40px_rgba(0,0,0,0.45)]"
          />
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div data-fade className="container-x absolute inset-x-0 bottom-0 pb-6 sm:pb-9">
        <motion.div
          className="grid items-end gap-5 sm:grid-cols-[1fr_auto_1fr]"
          initial={{ opacity: 0, y: 24 }}
          animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 1.1, ease: expo, delay: d + 1.1 }}
        >
          <div className="max-w-[30ch]">
            <p className="text-[1.05rem] leading-snug text-bone/90 sm:text-lg">{site.tagline}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-ash">
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${status.open ? "bg-ok shadow-[0_0_10px_rgba(159,211,168,.8)]" : "bg-ash"}`}
              />
              {statusLabel(status)}
            </p>
          </div>
          <Magnetic className="block sm:inline-block">
            <Button to="/book" size="lg" className="w-full sm:w-auto" cursor="Book">
              Book your experience
            </Button>
          </Magnetic>
          <div className="hidden justify-self-end sm:flex sm:items-center sm:gap-3 sm:text-sm sm:text-ash">
            <span>Scroll</span>
            <span aria-hidden="true" className="relative block h-12 w-px overflow-hidden bg-silver/15">
              <span className="animate-scroll-cue absolute inset-0 bg-gold-hi" />
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
