import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, RotateCw, Users } from "lucide-react";
import { categories, formatDuration, formatPrice, type CategoryId, type Service } from "@/data/services";
import { team } from "@/data/team";
import { dateParts, formatClock } from "@/lib/time";
import { Img } from "@/components/ui/Img";
import { Arabic } from "@/components/ui/Logo";

/* ------------------------------------------------------------------ */

export function Step({ n, title, done, children, id }: { n: number; title: string; done?: boolean; children: ReactNode; id?: string }) {
  return (
    <section aria-labelledby={`step-${n}`} id={id} className="scroll-mt-28 border-t border-silver/15 py-10 sm:py-12">
      <div className="mb-7 flex items-center gap-4">
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm transition-colors duration-500 ${
            done ? "border-gold bg-gold text-ink" : "border-silver/30 text-bone/80"
          }`}
        >
          {done ? <Check className="h-4 w-4" /> : n}
        </span>
        <h2 id={`step-${n}`} className="display-sm text-[clamp(1.8rem,3.2vw,2.6rem)] text-bone">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function ServicePicker({
  services,
  value,
  onChange,
  invalid,
}: {
  services: Service[];
  value: string;
  onChange: (id: string) => void;
  invalid?: boolean;
}) {
  const available = categories.filter((c) => services.some((s) => s.category === c.id));
  const initial = services.find((s) => s.id === value)?.category ?? available[0]?.id;
  const [cat, setCat] = useState<CategoryId>(initial);
  const list = services.filter((s) => s.category === cat);

  return (
    <fieldset className="min-w-0" aria-describedby={invalid ? "err-service" : undefined}>
      <legend className="sr-only">Choose a service</legend>
      <div role="group" aria-label="Service categories" className="no-scrollbar -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1">
        {available.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cat === c.id}
            onClick={() => setCat(c.id)}
            className={`relative h-10 shrink-0 rounded-full px-4 text-[0.92rem] transition-colors ${
              cat === c.id ? "text-ink" : "border border-silver/20 text-bone/75 hover:text-bone"
            }`}
          >
            {cat === c.id && <motion.span layoutId="svc-cat" className="absolute inset-0 rounded-full bg-gold-hi" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{c.title}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        {list.map((s) => (
          <label key={s.id} className="group relative block cursor-pointer">
            <input
              type="radio"
              name="service"
              value={s.id}
              checked={value === s.id}
              onChange={() => onChange(s.id)}
              className="peer sr-only"
            />
            <span className="flex h-full items-start justify-between gap-4 rounded-2xl border border-silver/15 bg-char p-4 transition-[border-color,background-color] duration-300 hover:border-silver/40 peer-checked:border-gold peer-checked:bg-gold/[0.07] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-hi">
              <span className="min-w-0">
                <span className="block text-[1.02rem] text-bone">{s.name}</span>
                <Arabic className="block text-sm text-ash">{s.ar}</Arabic>
                {s.includes && <span className="mt-1.5 block text-[0.82rem] leading-snug text-bone/55">{s.includes.join(", ")}</span>}
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-gold-hi wide">
                  {formatPrice(s.price)}
                  {s.priceNote && <span className="text-xs text-ash"> {s.priceNote}</span>}
                </span>
                {s.was && <s className="block text-xs text-ash">{formatPrice(s.was)}</s>}
                <span className="block text-xs text-ash">{formatDuration(s.duration)}</span>
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */

export function BarberPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const options = [{ id: "any", name: "Any barber", role: "First available" }, ...team.map((b) => ({ id: b.id, name: b.name, role: b.role }))];
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Choose a barber</legend>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
        {options.map((o) => {
          const barber = team.find((b) => b.id === o.id);
          return (
            <label key={o.id} className="relative block cursor-pointer">
              <input type="radio" name="barber" value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer sr-only" />
              <span className="flex h-full flex-col items-center rounded-2xl border border-silver/15 bg-char px-3 py-5 text-center transition-[border-color,background-color] duration-300 hover:border-silver/40 peer-checked:border-gold peer-checked:bg-gold/[0.07] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-hi">
                <span className="mb-3 block h-16 w-16 overflow-hidden rounded-full border border-silver/20 bg-ink">
                  {barber ? (
                    <Img photo={barber.photo} sizes="64px" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-gold">
                      <Users className="h-6 w-6" aria-hidden="true" />
                    </span>
                  )}
                </span>
                <span className="block text-bone">{o.name}</span>
                <span className="block text-xs text-ash">{o.role}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */

export function DatePicker({ dates, value, onChange }: { dates: string[]; value: string; onChange: (d: string) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-sm text-ash">Date</legend>
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2" data-lenis-prevent>
        {dates.map((d) => {
          const p = dateParts(d);
          return (
            <label key={d} className="relative block shrink-0 cursor-pointer">
              <input type="radio" name="date" value={d} checked={value === d} onChange={() => onChange(d)} className="peer sr-only" />
              <span
                className="flex w-[4.6rem] flex-col items-center rounded-2xl border border-silver/15 bg-char py-3 transition-[border-color,background-color,color] duration-300 hover:border-silver/40 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-hi"
              >
                <span className="text-xs opacity-70">{p.weekday}</span>
                <span className="display-sm text-[1.9rem] leading-none">{p.day}</span>
                <span className="text-xs opacity-70">{p.month}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const PERIODS = [
  { label: "Afternoon", from: 0, to: 17 * 60 },
  { label: "Evening", from: 17 * 60, to: 21 * 60 },
  { label: "Late", from: 21 * 60, to: 24 * 60 },
  { label: "After midnight", from: 24 * 60, to: 48 * 60 },
];

export function TimePicker({
  starts,
  value,
  onChange,
  state,
  onRetry,
  invalid,
}: {
  starts: number[];
  value: number | null;
  onChange: (m: number) => void;
  state: "loading" | "error" | "ready";
  onRetry: () => void;
  invalid?: boolean;
}) {
  if (state === "loading") {
    return (
      <div aria-live="polite" aria-busy="true">
        <p className="mb-3 text-sm text-ash">Checking free times…</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className="h-12 animate-pulse rounded-xl bg-char" />
          ))}
        </div>
      </div>
    );
  }
  if (state === "error") {
    return (
      <div role="alert" className="rounded-2xl border border-danger/40 bg-danger/[0.06] p-5">
        <p className="text-bone">We couldn't load free times for this day.</p>
        <button type="button" onClick={onRetry} className="mt-3 inline-flex items-center gap-2 text-gold-hi underline underline-offset-4">
          <RotateCw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
      </div>
    );
  }
  if (!starts.length) {
    return (
      <p role="status" className="rounded-2xl border border-silver/15 bg-char p-5 text-bone/80">
        No free times left on this day for this service. Try another date, or choose “Any barber”.
      </p>
    );
  }

  return (
    <fieldset className="min-w-0" aria-describedby={invalid ? "err-time" : undefined}>
      <legend className="mb-3 text-sm text-ash">Time</legend>
      <div className="space-y-5">
        {PERIODS.map((p) => {
          const slots = starts.filter((s) => s >= p.from && s < p.to);
          if (!slots.length) return null;
          return (
            <div key={p.label}>
              <p className="mb-2 text-xs text-bone/50">{p.label}</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
                {slots.map((s) => (
                  <label key={s} className="relative block cursor-pointer">
                    <input type="radio" name="time" value={s} checked={value === s} onChange={() => onChange(s)} className="peer sr-only" />
                    <span className="flex h-12 items-center justify-center rounded-xl border border-silver/15 bg-char text-[0.95rem] tabular-nums transition-[border-color,background-color,color] duration-300 hover:border-silver/45 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-hi">
                      {formatClock(s)}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
