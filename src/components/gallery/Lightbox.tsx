import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryItem } from "@/data/content";
import { Img } from "@/components/ui/Img";
import { useAppState } from "@/context/AppState";

interface Props {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}

/** Full-screen viewer. The photo grows out of its grid tile (shared layout), then arrows/keys/swipe browse. */
export function Lightbox({ items, index, onClose, onIndex }: Props) {
  const { lenis } = useAppState();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const item = items[index];
  const count = items.length;
  const prev = () => onIndex((index - 1 + count) % count);
  const next = () => onIndex((index + 1) % count);

  useEffect(() => {
    lenis?.stop();
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const opener = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = prevOverflow;
      lenis?.start();
      opener?.focus({ preventScroll: true });
    };
  }, [lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onIndex((index - 1 + count) % count);
      else if (e.key === "ArrowRight") onIndex((index + 1) % count);
      else if (e.key === "Tab" && dialog.current) {
        const nodes = Array.from(dialog.current.querySelectorAll<HTMLElement>("button"));
        const i = nodes.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          nodes[nodes.length - 1].focus();
        } else if (!e.shiftKey && i === nodes.length - 1) {
          e.preventDefault();
          nodes[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onClose, onIndex]);

  return (
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${count}: ${item.caption}`}
      className="fixed inset-0 z-[120] flex flex-col bg-ink/95 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="container-x flex h-20 shrink-0 items-center justify-between">
        <p className="text-sm text-ash">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </p>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-silver/25 text-bone hover:border-gold hover:text-gold-hi"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-24" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.figure
            key={item.photo.src}
            layoutId={`gallery-${item.photo.src}`}
            className="relative flex max-h-full flex-col items-center"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.3}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80) next();
              else if (info.offset.x > 80) prev();
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <Img
              photo={item.photo}
              sizes="90vw"
              draggable={false}
              className="max-h-[calc(100svh-12rem)] w-auto max-w-full select-none rounded-[1.25rem] object-contain"
              style={{ aspectRatio: item.photo.ratio }}
              width={1200}
              height={Math.round(1200 / item.photo.ratio)}
            />
            <figcaption className="mt-4 text-center text-bone/80">
              {item.caption}
              <span className="text-ash">, {item.tag}</span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>

        <button
          type="button"
          onClick={prev}
          aria-label="Previous photo"
          className="absolute left-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-silver/25 bg-ink/50 text-bone hover:border-gold hover:text-gold-hi sm:left-8 sm:flex"
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next photo"
          className="absolute right-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border border-silver/25 bg-ink/50 text-bone hover:border-gold hover:text-gold-hi sm:right-8 sm:flex"
        >
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>

      <div className="flex h-20 shrink-0 items-center justify-center gap-3 sm:hidden">
        <button type="button" onClick={prev} aria-label="Previous photo" className="flex h-12 w-12 items-center justify-center rounded-full border border-silver/25 text-bone">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={next} aria-label="Next photo" className="flex h-12 w-12 items-center justify-center rounded-full border border-silver/25 text-bone">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </motion.div>
  );
}
