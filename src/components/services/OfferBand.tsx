import { Check } from "lucide-react";
import { activeOffers, formatDuration, formatPrice } from "@/data/services";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Button } from "@/components/ui/Button";
import { Arabic } from "@/components/ui/Logo";

/** White Friday offers. Renders nothing when offers are switched off or expired. */
export function OfferBand() {
  const offers = activeOffers();
  if (!offers.length) return null;

  return (
    <section aria-labelledby="offers-title" className="relative overflow-hidden bg-char py-24 sm:py-32">
      <div aria-hidden="true" className="absolute -right-[20%] top-0 h-[120%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(200,161,90,0.14),transparent)]" />
      <div className="container-x relative">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm text-gold-hi">Limited time</p>
            <SplitReveal as="h2" text="White Friday" className="display mt-3 block text-[clamp(3.2rem,10vw,9.5rem)] text-bone" />
          </div>
          <p className="max-w-[38ch] text-bone/70 lg:pb-4">
            Two complete packages at their lowest price of the year. Book online or on WhatsApp while the offer runs.
          </p>
        </div>

        <ul className="mt-14 grid gap-5 lg:grid-cols-2">
          {offers.map((o) => (
            <li key={o.id} className="group relative flex flex-col rounded-[2rem] border border-gold/25 bg-ink/60 p-7 transition-colors duration-500 hover:border-gold/60 sm:p-10">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <h3 className="display-sm text-[clamp(2.2rem,4vw,3.4rem)] text-bone">{o.name}</h3>
                  <Arabic className="mt-1 block text-ash">{o.ar}</Arabic>
                </div>
                {o.was && (
                  <span className="shrink-0 rounded-full border border-gold/40 px-3.5 py-1.5 text-sm text-gold-hi">
                    Save {formatPrice(o.was - o.price)}
                  </span>
                )}
              </div>

              <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[0.95rem] text-bone/80">
                {o.includes?.map((inc) => (
                  <li key={inc} className="flex items-center gap-2.5">
                    <Check className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                    {inc}
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-silver/10 pt-7 sm:mt-auto">
                <div>
                  {o.was && (
                    <p className="text-ash">
                      <span className="sr-only">Was </span>
                      <s>{formatPrice(o.was)}</s>
                    </p>
                  )}
                  <p className="text-gold-metal display-sm text-[clamp(2.6rem,5vw,4rem)]">
                    <span className="sr-only">Now </span>
                    {formatPrice(o.price)}
                  </p>
                  <p className="mt-1 text-sm text-ash">About {formatDuration(o.duration)}</p>
                </div>
                <Button to={`/book?service=${o.id}`} size="md">
                  Book {o.name}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
