import { Page } from "@/components/layout/Page";
import { PageHeader } from "@/components/layout/PageHeader";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/Button";
import { team } from "@/data/team";

export default function Team() {
  return (
    <Page
      path="/team"
      title="Our Team"
      description="Meet the barbers at Our Planet, Heliopolis: fades, beard sculpting, colour and skin care specialists. Book directly with the barber you want."
    >
      <PageHeader title="The barbers." ar="فريق أور بلانت">
        Each barber has a specialty, and every one of them can do a complete cut and beard. Book with someone by name,
        or let us pick whoever is free first.
      </PageHeader>

      <section aria-label="Barber profiles" className="container-x pb-28 sm:pb-40">
        <ul className="space-y-28 sm:space-y-40">
          {team.map((b, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={b.id} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
                <div className={`lg:col-span-5 ${flip ? "lg:order-2 lg:col-start-8" : ""}`}>
                  <ParallaxImage
                    photo={b.photo}
                    className="group mx-auto aspect-[3/4] max-w-[480px] rounded-t-full"
                    imgClassName="grayscale-[0.35] transition-[filter] duration-700 group-hover:grayscale-0"
                    sizes="(min-width:1024px) 38vw, 90vw"
                    speed={6}
                  />
                </div>
                <div className={`lg:col-span-6 ${flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-7"}`}>
                  <p className="text-sm text-gold-hi">{b.role}</p>
                  <SplitReveal as="h2" text={b.name} className="display mt-2 block text-[clamp(3.4rem,9vw,9rem)] text-bone" />
                  <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-bone/75">{b.bio}</p>
                  <ul className="mt-8 flex flex-wrap gap-2" aria-label={`${b.name}'s specialties`}>
                    {b.specialties.map((s) => (
                      <li key={s} className="rounded-full border border-silver/20 px-4 py-1.5 text-sm text-bone/80">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-10 flex flex-wrap items-center gap-6">
                    <Magnetic>
                      <Button to={`/book?barber=${b.id}`} size="lg">
                        Book with {b.name}
                      </Button>
                    </Magnetic>
                    <p className="text-sm text-ash">{b.years} years behind the chair</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </Page>
  );
}
