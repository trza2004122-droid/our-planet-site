import { createElement, type ElementType } from "react";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMedia";

interface Props {
  text: string;
  id?: string;
  as?: ElementType;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  /** "view" animates when scrolled into view; "mount" animates when `play` becomes true */
  trigger?: "view" | "mount";
  play?: boolean;
}

/**
 * Word-by-word masked reveal: each word rises out of its own clipping box.
 * Screen readers get the plain sentence via aria-label.
 */
export function SplitReveal({
  text,
  id,
  as = "span",
  className,
  wordClassName,
  delay = 0,
  stagger = 0.06,
  trigger = "view",
  play = true,
}: Props) {
  const reduced = usePrefersReducedMotion();
  const words = text.split(" ");

  const variants = {
    hidden: { y: reduced ? 0 : "108%", opacity: reduced ? 0 : 1 },
    shown: (i: number) => ({
      y: "0%",
      opacity: 1,
      transition: { duration: reduced ? 0.4 : 1.05, ease: [0.16, 1, 0.3, 1] as const, delay: delay + i * stagger },
    }),
  };

  const animateProps =
    trigger === "view"
      ? { initial: "hidden", whileInView: "shown", viewport: { once: true, margin: "0px 0px -12% 0px" } }
      : { initial: "hidden", animate: play ? "shown" : "hidden" };

  return createElement(
    as,
    { id, className, "aria-label": text },
    words.map((word, i) => (
      <span key={`${word}-${i}`} aria-hidden="true" className="-mb-[0.2em] inline-block overflow-hidden pb-[0.2em] align-bottom">
        <motion.span className={`inline-block will-change-transform ${wordClassName ?? ""}`} custom={i} variants={variants} {...animateProps}>
          {word}
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      </span>
    )),
  );
}
