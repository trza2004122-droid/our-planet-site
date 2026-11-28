import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { formatDuration, formatPrice, type Service } from "@/data/services";
import { Img } from "@/components/ui/Img";
import { Arabic } from "@/components/ui/Logo";

/** Package cards: photo in a mirror-arch, what's included, duration and price. The whole card books it. */
export function PackageCards({ items }: { items: Service[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((s, i) => (
        <motion.li
          key={s.id}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -8% 0px" }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: (i % 3) * 0.08 }}
        >
          <Link
            to={`/book?service=${s.id}`}
            className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-silver/12 bg-char p-4 transition-colors duration-500 hover:border-gold/45"
            aria-label={`Book ${s.name}, ${formatPrice(s.price)}`}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] rounded-t-[10rem] bg-ink">
              {s.image && (
                <Img
                  photo={s.image}
                  sizes="(min-width:1280px) 30vw, (min-width:640px) 45vw, 92vw"
                  className="h-full w-full object-cover opacity-85 transition-[transform,opacity] duration-[1.2s] ease-[var(--ease-expo)] group-hover:scale-[1.06] group-hover:opacity-100"
                />
              )}
              <div aria-hidden="true" className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(236,216,160,0)] transition-shadow duration-700 group-hover:shadow-[inset_0_0_0_1px_rgba(236,216,160,0.6),inset_0_0_60px_rgba(236,216,160,0.18)]" />
            </div>

            <div className="flex flex-1 flex-col px-2 pb-2 pt-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="display-sm text-[2.1rem] text-bone transition-colors duration-500 group-hover:text-gold-hi">{s.name}</h3>
                <Arabic className="text-sm text-ash">{s.ar}</Arabic>
              </div>
              {s.description && <p className="mt-3 text-[0.98rem] leading-relaxed text-bone/70">{s.description}</p>}
              {s.includes && (
                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Included">
                  {s.includes.map((inc) => (
                    <li key={inc} className="rounded-full border border-silver/15 px-3 py-1 text-[0.8rem] text-bone/75">
                      {inc}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                <span className="flex items-center gap-1.5 text-sm text-ash">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {formatDuration(s.duration)}
                </span>
                <span className="text-gold-metal text-2xl font-medium wide">{formatPrice(s.price)}</span>
              </div>
              <span className="mt-5 flex h-12 items-center justify-center rounded-full border border-gold/40 text-[0.95rem] text-gold-hi transition-colors duration-500 group-hover:bg-gold group-hover:text-ink">
                Book {s.name}
              </span>
            </div>
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}
