import { useLayoutEffect, useRef } from "react";
import { motion } from "framer-motion";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/useMedia";
import { Img } from "@/components/ui/Img";
import type { Photo } from "@/data/images";

interface Props {
  photo: Photo;
  /** Classes for the frame: size, aspect ratio and shape (e.g. rounded-t-full for an arch) */
  className?: string;
  imgClassName?: string;
  sizes?: string;
  /** Parallax travel in percent of the image height */
  speed?: number;
  /** Mask reveal when scrolled into view */
  reveal?: boolean;
  priority?: boolean;
}

/**
 * Image in a clipping frame. On scroll the photo drifts inside the frame
 * (GSAP ScrollTrigger); on first view the frame opens from the bottom.
 */
export function ParallaxImage({ photo, className = "", imgClassName = "", sizes, speed = 9, reveal = true, priority }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const reduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (reduced || !frame.current || !img.current || speed === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        img.current,
        { yPercent: -speed },
        {
          yPercent: speed,
          ease: "none",
          scrollTrigger: { trigger: frame.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    }, frame);
    return () => ctx.revert();
  }, [reduced, speed]);

  const animate = reveal && !reduced;

  return (
    <motion.div
      ref={frame}
      className={`relative overflow-hidden bg-char ${className}`}
      initial={animate ? { clipPath: "inset(100% 0% 0% 0%)" } : false}
      whileInView={animate ? { clipPath: "inset(0% 0% 0% 0%)" } : undefined}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
    >
      <motion.div
        className="absolute inset-0"
        initial={animate ? { scale: 1.25 } : false}
        whileInView={animate ? { scale: 1 } : undefined}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <Img
          ref={img}
          photo={photo}
          sizes={sizes}
          priority={priority}
          className={`absolute inset-0 h-full w-full scale-[1.22] object-cover ${imgClassName}`}
        />
      </motion.div>
    </motion.div>
  );
}
