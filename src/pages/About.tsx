import { Link } from "react-router-dom";
import { Page } from "@/components/layout/Page";
import { PageHeader } from "@/components/layout/PageHeader";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ScrubText } from "@/components/motion/ScrubText";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { BookingCta } from "@/components/home/BookingCta";
import { Img } from "@/components/ui/Img";
import { photos } from "@/data/images";
import { principles } from "@/data/content";
import { team } from "@/data/team";

export default function About() {
  return (
    <Page
      path="/about"
      title="About"
      description="The story and philosophy behind Our Planet Barbershop in Heliopolis: precision, ritual and hospitality, from the first consultation to the final mirror check."
    >
      <PageHeader title="Built around the chair." ar="عن أور بلانت">
        Our Planet is built on a simple idea: a good barber shouldn't be rushed by a full waiting room. So the shop runs
        on appointments, and the time in the chair belongs to you.
      </PageHeader>

      {/* Editorial image layout */}
      <section aria-label="Inside the shop" className="container-x relative">
        <div className="grid gap-5 lg:grid-cols-12">
          <ParallaxImage
            photo={photos.shopInterior}
            className="aspect-[4/3] rounded-[1.75rem] lg:col-span-8 lg:aspect-[16/10]"
            sizes="(min-width:1024px) 66vw, 100vw"
            priority
          />
          <div className="flex flex-col justify-end gap-5 lg:col-span-4">
            <ParallaxImage
              photo={photos.razorFade}
              className="aspect-[3/4] rounded-t-full lg:-ml-24 lg:mb-[-4rem]"
              sizes="(min-width:1024px) 30vw, 100vw"
              speed={14}
            />
          </div>
        </div>
      </section>

      {/* Story */}
      <section aria-labelledby="story-title" className="container-x py-28 sm:py-40">
        <div className="grid gap-12 lg:grid-cols-12">
          <h2 id="story-title" className="text-sm text-ash lg:col-span-3">
            Our story
          </h2>
          <div className="lg:col-span-8">
            <ScrubText
              className="display-sm text-[clamp(1.9rem,3.8vw,3.8rem)] text-bone"
              text="We wanted a place on Mohamed Farid Street where a haircut could take as long as it needs to, and where hair, beard and skin are looked after by people who specialise in each."
            />
            <div className="mt-14 grid gap-8 text-lg leading-relaxed text-bone/75 sm:grid-cols-2">
              <p>
                The floor works like a studio: appointments, not a queue, so nobody is cutting with one eye on the
                door. Skin care has its own treatments, from a classic cleansing to Hydrafacial and Elite Oxygeno
                peels, so you can finish a cut and a facial in one visit.
              </p>
              <p>
                We use products we would put on our own heads: CHI, L'Oréal Professionnel and Olaplex for treatments
                and colour. And we keep prices on the wall and on this site, so you know what a visit costs before you
                sit down.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section aria-labelledby="philosophy-title" className="bg-char py-28 sm:py-36">
        <div className="container-x">
          <SplitReveal as="h2" id="philosophy-title" text="What we believe" className="display block text-[clamp(2.8rem,7vw,7.5rem)] text-bone" />
          <ul className="mt-16 border-t border-silver/15">
            {principles.map((p) => (
              <li key={p.title} className="grid gap-4 border-b border-silver/15 py-10 lg:grid-cols-12 lg:gap-8 lg:py-14">
                <h3 className="display-sm text-[clamp(2.2rem,4.5vw,4.4rem)] text-silver-metal lg:col-span-5">{p.title}</h3>
                <p className="max-w-[52ch] text-lg leading-relaxed text-bone/75 lg:col-span-6 lg:col-start-7">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Team preview */}
      <section aria-labelledby="team-preview-title" className="container-x py-28 sm:py-36">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SplitReveal as="h2" id="team-preview-title" text="The people" className="display block text-[clamp(2.8rem,7vw,7.5rem)] text-bone" />
          <Link to="/team" className="border-b border-silver/40 pb-1 text-bone hover:border-gold hover:text-gold-hi sm:mb-3">
            Meet the whole team
          </Link>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {team.map((b) => (
            <li key={b.id}>
              <Link to="/team" className="group block">
                <div className="aspect-[3/4] overflow-hidden rounded-t-full bg-char">
                  <Img
                    photo={b.photo}
                    sizes="(min-width:1024px) 25vw, 50vw"
                    className="h-full w-full object-cover grayscale transition-[filter,transform] duration-700 ease-[var(--ease-expo)] group-hover:scale-105 group-hover:grayscale-0"
                  />
                </div>
                <p className="mt-4 text-xl text-bone">{b.name}</p>
                <p className="text-sm text-ash">{b.role}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <BookingCta />
    </Page>
  );
}
