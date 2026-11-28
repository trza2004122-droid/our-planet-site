import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { categories, formatDuration, formatPrice, menu, type CategoryId } from "@/data/services";
import { Arabic } from "@/components/ui/Logo";

const MENU_CATS = categories.filter((c) => c.id !== "packages" && c.id !== "offers");

/** The full à-la-carte price list, one category per tab (keyboard: arrow keys). */
export function MenuTabs() {
  const [active, setActive] = useState<CategoryId>(MENU_CATS[0].id);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const current = MENU_CATS.find((c) => c.id === active)!;
  const items = menu.filter((m) => m.category === active);

  const onKey = (e: KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % MENU_CATS.length;
    if (e.key === "ArrowLeft") next = (i - 1 + MENU_CATS.length) % MENU_CATS.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = MENU_CATS.length - 1;
    if (next >= 0) {
      e.preventDefault();
      setActive(MENU_CATS[next].id);
      tabs.current[next]?.focus();
    }
  };

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-[clamp(1rem,4.2vw,4rem)] bg-ink/85 px-[clamp(1rem,4.2vw,4rem)] backdrop-blur-xl">
        <div role="tablist" aria-label="Menu categories" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-silver/15">
          {MENU_CATS.map((c, i) => {
            const selected = c.id === active;
            return (
              <button
                key={c.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`${uid}-tab-${c.id}`}
                aria-selected={selected}
                aria-controls={`${uid}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(c.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={`relative shrink-0 px-4 py-5 text-[1.02rem] transition-colors sm:px-6 ${selected ? "text-bone" : "text-bone/50 hover:text-bone/80"}`}
              >
                {c.title}
                {selected && (
                  <motion.span layoutId={`${uid}-tab-line`} className="absolute inset-x-3 -bottom-px h-px bg-gold sm:inset-x-5" transition={{ type: "spring", stiffness: 400, damping: 36 }} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`} className="pt-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
              <p className="text-bone/70">{current.blurb}</p>
              <Arabic className="text-lg text-ash">{current.ar}</Arabic>
            </div>
            <ul className="grid gap-x-16 lg:grid-cols-2">
              {items.map((m) => (
                <li key={m.id} className="border-b border-silver/10">
                  <div className="flex items-center gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-end gap-3">
                        <span className="text-[1.05rem] text-bone">{m.name}</span>
                        <span aria-hidden="true" className="dotted-leader mb-1.5 h-[3px] flex-1" />
                        <span className="shrink-0 text-gold-hi wide">
                          {formatPrice(m.price)}
                          {m.priceNote && <span className="text-sm text-ash"> {m.priceNote}</span>}
                        </span>
                      </div>
                      <div className="mt-0.5 flex justify-between gap-3 text-sm text-ash">
                        <Arabic>{m.ar}</Arabic>
                        {m.bookable !== false && <span>{formatDuration(m.duration)}</span>}
                      </div>
                    </div>
                    {m.bookable !== false ? (
                      <Link
                        to={`/book?service=${m.id}`}
                        aria-label={`Book ${m.name} (${current.title})`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-silver/20 text-bone/70 transition-colors hover:border-gold hover:bg-gold hover:text-ink"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="h-10 w-10 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
