import type { ReactNode } from "react";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Arabic } from "./Logo";

/** Large section title with an optional Arabic counterpart and a side note/action. */
export function SectionHead({
  id,
  title,
  ar,
  aside,
  as = "h2",
  className = "",
}: {
  id?: string;
  title: string;
  ar?: string;
  aside?: ReactNode;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between ${className}`}>
      <div>
        <SplitReveal id={id} as={as} text={title} className="display block text-[clamp(2.8rem,7.5vw,8rem)] text-bone" />
        {ar && <Arabic className="mt-3 block text-lg text-ash">{ar}</Arabic>}
      </div>
      {aside && <div className="max-w-[40ch] text-bone/70 lg:pb-3">{aside}</div>}
    </div>
  );
}
