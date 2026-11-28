import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Arabic } from "@/components/ui/Logo";
import { useAppState } from "@/context/AppState";

/** Opening title for interior pages: one oversized line that rises in as the curtain lifts. */
export function PageHeader({ title, ar, children }: { title: string; ar?: string; children?: ReactNode }) {
  const { introDone } = useAppState();
  return (
    <header className="container-x relative pb-14 pt-32 sm:pb-20 sm:pt-44">
      <SplitReveal
        as="h1"
        text={title}
        trigger="mount"
        play={introDone}
        delay={0.55}
        stagger={0.07}
        className="display block max-w-[14ch] text-[clamp(3.2rem,10.5vw,11.5rem)] text-bone"
      />
      {(children || ar) && (
        <motion.div
          className="mt-10 grid gap-6 sm:mt-14 lg:grid-cols-12"
          initial={{ opacity: 0, y: 20 }}
          animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.95 }}
        >
          {ar && <Arabic className="text-xl text-ash lg:col-span-3">{ar}</Arabic>}
          {children && <div className="max-w-[52ch] text-lg leading-relaxed text-bone/75 lg:col-span-6 lg:col-start-5">{children}</div>}
        </motion.div>
      )}
      <div aria-hidden="true" className="hairline mt-14 sm:mt-20" />
    </header>
  );
}
