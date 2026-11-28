import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { formatDuration, formatPrice, type Service } from "@/data/services";
import { useFinePointer, usePrefersReducedMotion } from "@/hooks/useMedia";
import { Img } from "@/components/ui/Img";
import { Arabic } from "@/components/ui/Logo";

/**
 * Editorial list of packages. On desktop the package photo floats beside the
 * cursor inside a small mirror-shaped frame; on touch, each row carries its
 * own thumbnail. Every row books that package.
 */
export function PackageList({ items }: { items: Service[] }) {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 22, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 180, damping: 22, mass: 0.5 });
  const showFloat = fine && !reduced;

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        if (!showFloat || !listRef.current) return;
        const r = listRef.current.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
      onPointerLeave={() => setActive(null)}
    >
      <ul ref={listRef} className="border-t border-silver/15">
        {items.map((s, i) => (
          <li key={s.id} className="border-b border-silver/15" onPointerEnter={() => setActive(i)}>
            <Link
              to={`/book?service=${s.id}`}
              aria-label={`Book ${s.name}, ${formatPrice(s.price)}, about ${formatDuration(s.duration)}`}
              className="group grid grid-cols-[4.5rem_1fr] items-center gap-x-5 gap-y-2 py-6 sm:py-8 lg:grid-cols-12 lg:gap-x-8"
            >
              {/* touch thumbnail */}
              <span className="row-span-2 block aspect-[3/4] overflow-hidden rounded-t-full bg-char lg:hidden">
                {s.image && <Img photo={s.image} sizes="72px" className="h-full w-full object-cover" />}
              </span>

              <span className="lg:col-span-5">
                <span className="display-sm block text-[clamp(1.9rem,4.4vw,4.2rem)] text-bone transition-[color,transform] duration-500 ease-[var(--ease-expo)] group-hover:translate-x-2 group-hover:text-gold-hi">
                  {s.name}
                </span>
                <Arabic className="mt-1 block text-[0.95rem] text-ash">{s.ar}</Arabic>
              </span>

              <span className="col-start-2 text-[0.95rem] leading-relaxed text-bone/65 lg:col-span-4 lg:col-start-auto">
                {s.includes?.join(", ")}
                <span className="mt-1 block text-sm text-ash">{formatDuration(s.duration)}</span>
              </span>

              <span className="col-start-2 flex items-center justify-between gap-4 lg:col-span-3 lg:col-start-auto lg:justify-end">
                <span className="text-gold-metal text-[1.35rem] font-medium wide sm:text-2xl">{formatPrice(s.price)}</span>
                <span
                  aria-hidden="true"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-silver/25 text-bone/70 transition-all duration-500 group-hover:rotate-45 group-hover:border-gold group-hover:bg-gold group-hover:text-ink"
                >
                  <ArrowUpRight className="h-5 w-5" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {showFloat && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 hidden lg:block"
          style={{ x: sx, y: sy }}
        >
          <AnimatePresence>
            {active !== null && items[active]?.image && (
              <motion.div
                key="float"
                className="relative -translate-y-1/2 translate-x-10"
                initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.6, rotate: 6 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="mirror-glow relative h-[300px] w-[210px] overflow-hidden rounded-full bg-char">
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={items[active].id}
                      className="absolute inset-0"
                      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
                      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
                    >
                      <Img photo={items[active].image!} sizes="210px" className="h-full w-full object-cover" />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
