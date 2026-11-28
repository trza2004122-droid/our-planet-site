import { useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Page } from "@/components/layout/Page";
import { PageHeader } from "@/components/layout/PageHeader";
import { Lightbox } from "@/components/gallery/Lightbox";
import { Img } from "@/components/ui/Img";
import { gallery, type GalleryItem, type GalleryTag } from "@/data/content";
import { useMedia } from "@/hooks/useMedia";

const FILTERS: ("All" | GalleryTag)[] = ["All", "Cuts", "Beard", "Care", "Shop"];

/** Shortest-column-first masonry, so order reads left-to-right and columns stay balanced. */
function toColumns(items: GalleryItem[], n: number) {
  const cols: GalleryItem[][] = Array.from({ length: n }, () => []);
  const heights = new Array(n).fill(0);
  for (const it of items) {
    const i = heights.indexOf(Math.min(...heights));
    cols[i].push(it);
    heights[i] += 1 / it.photo.ratio;
  }
  return cols;
}

export default function Gallery() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [open, setOpen] = useState<number | null>(null);
  const lg = useMedia("(min-width: 1024px)");
  const sm = useMedia("(min-width: 640px)");
  const n = lg ? 3 : sm ? 2 : 1;

  const items = useMemo(() => (filter === "All" ? gallery : gallery.filter((g) => g.tag === filter)), [filter]);
  const columns = useMemo(() => toColumns(items, n), [items, n]);

  return (
    <Page
      path="/gallery"
      title="Gallery"
      description="Haircuts, fades, beard work and treatments from the chairs at Our Planet Barbershop, Heliopolis."
    >
      <PageHeader title="The gallery." ar="معرض الصور">
        Cuts, beards and quiet moments from the shop floor. Select a photo to see it full size.
      </PageHeader>

      <section aria-label="Photos" className="container-x pb-28 sm:pb-40">
        <div role="group" aria-label="Filter photos" className="mb-10 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`relative h-11 rounded-full px-5 text-[0.95rem] transition-colors duration-300 ${
                filter === f ? "text-ink" : "border border-silver/20 text-bone/75 hover:border-silver/50 hover:text-bone"
              }`}
            >
              {filter === f && (
                <motion.span layoutId="gallery-filter" className="absolute inset-0 rounded-full bg-gold-hi" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              <span className="relative">{f}</span>
            </button>
          ))}
        </div>

        <LayoutGroup>
          <div className="flex gap-5">
            {columns.map((col, ci) => (
              <div key={ci} className="flex min-w-0 flex-1 flex-col gap-5">
                <AnimatePresence mode="popLayout">
                  {col.map((item) => {
                    const idx = items.indexOf(item);
                    return (
                      <motion.button
                        key={item.photo.src}
                        layout
                        type="button"
                        onClick={() => setOpen(idx)}
                        data-cursor="View"
                        aria-label={`Open photo: ${item.caption}`}
                        className="group relative block w-full overflow-hidden rounded-[1.25rem] bg-char text-left"
                        initial={{ opacity: 0, scale: 0.94 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      >
                        <motion.div layoutId={`gallery-${item.photo.src}`} style={{ aspectRatio: item.photo.ratio }} className="relative overflow-hidden">
                          <Img
                            photo={item.photo}
                            sizes="(min-width:1024px) 31vw, (min-width:640px) 46vw, 92vw"
                            className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.05]"
                          />
                        </motion.div>
                        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-2 items-end justify-between bg-gradient-to-t from-ink/85 to-transparent p-5 pt-16 text-sm text-bone opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
                          <span>{item.caption}</span>
                          <span className="text-ash">{item.tag}</span>
                        </span>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {open !== null && items[open] && (
              <Lightbox items={items} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
            )}
          </AnimatePresence>
        </LayoutGroup>
      </section>
    </Page>
  );
}
