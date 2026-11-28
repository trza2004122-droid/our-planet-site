import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { gallery } from "@/data/content";
import { Img } from "@/components/ui/Img";
import { SplitReveal } from "@/components/motion/SplitReveal";

const reel = gallery.slice(0, 7);

/**
 * Desktop: the section pins and the photographs travel sideways as you
 * scroll, like walking past the chairs. Touch: a native swipeable strip.
 */
export function GalleryReel() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (reduced || !section.current || !track.current) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });
      // counter-drift inside each frame for depth
      gsap.utils.toArray<HTMLElement>("[data-reel-img]").forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
          },
        );
      });
    });
    return () => mm.revert();
  }, [reduced]);

  return (
    <section ref={section} aria-labelledby="reel-title" className="relative overflow-hidden py-24 lg:flex lg:h-[100svh] lg:items-center lg:py-0">
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory items-center gap-5 overflow-x-auto px-[clamp(1rem,4.2vw,4rem)] lg:snap-none lg:gap-10 lg:overflow-visible"
      >
        <div className="w-[78vw] shrink-0 snap-start sm:w-[50vw] lg:w-[34vw]">
          <p className="text-sm text-ash">From the chair</p>
          <SplitReveal
            as="h2"
            text="Work we're proud of."
            className="display mt-3 block text-[clamp(3rem,6.5vw,7rem)] text-bone"
          />
          <Link to="/gallery" className="mt-8 inline-flex items-center gap-2 border-b border-silver/40 pb-1 text-bone hover:border-gold hover:text-gold-hi">
            Open the gallery <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {reel.map((item, i) => {
          const tall = i % 3 !== 1;
          return (
            <figure key={item.caption} className="shrink-0 snap-start">
              <Link to="/gallery" data-cursor="View" className="block">
                <div
                  className={`relative overflow-hidden bg-char ${
                    tall
                      ? "h-[62vh] max-h-[640px] w-[64vw] rounded-t-full sm:w-[38vw] lg:h-[68vh] lg:w-[24vw]"
                      : "h-[46vh] max-h-[460px] w-[78vw] rounded-[1.5rem] sm:w-[52vw] lg:h-[50vh] lg:w-[34vw]"
                  }`}
                >
                  <Img
                    data-reel-img
                    photo={item.photo}
                    sizes="(min-width:1024px) 34vw, 78vw"
                    className="absolute inset-0 h-full w-full scale-[1.15] object-cover transition-[filter] duration-700 hover:brightness-110"
                  />
                </div>
              </Link>
              <figcaption className="mt-4 flex justify-between gap-4 text-sm text-ash">
                <span>{item.caption}</span>
                <span className="text-bone/40">{item.tag}</span>
              </figcaption>
            </figure>
          );
        })}
        <div aria-hidden="true" className="w-[4vw] shrink-0" />
      </div>
    </section>
  );
}
