import { Link } from "react-router-dom";
import { ScrubText } from "@/components/motion/ScrubText";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { photos } from "@/data/images";
import { site } from "@/config/site";

export function Intro() {
  return (
    <section aria-labelledby="intro-title" className="container-x relative py-28 sm:py-40">
      <h2 id="intro-title" className="sr-only">
        About Our Planet
      </h2>
      <div className="grid gap-10 lg:grid-cols-12">
        <p className="text-sm text-ash lg:col-span-3 lg:pt-4">
          {site.address.street}
          <br />
          {site.address.area}, {site.address.city}
        </p>
        <ScrubText
          className="display-sm text-[clamp(2rem,4.6vw,4.6rem)] text-bone lg:col-span-9"
          text="Our Planet is a barbershop where your cut, your beard and your skin are treated as one piece of work. Sit down once. Leave finished."
        />
      </div>

      <div className="mt-20 grid items-end gap-10 sm:mt-28 lg:grid-cols-12">
        <ParallaxImage
          photo={photos.topCut}
          className="aspect-[4/5] rounded-t-full lg:col-span-4 lg:col-start-2"
          sizes="(min-width:1024px) 30vw, 90vw"
        />
        <div className="lg:col-span-5 lg:col-start-7 lg:pb-10">
          <p className="max-w-[46ch] text-lg leading-relaxed text-bone/80">
            Every visit starts with a conversation about how you wear your hair and how much time you have. Then the
            barber works without watching the clock: hot towels, a proper rinse, oil baths when your hair needs them,
            and a finish you can recreate at home.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <Link to="/about" className="border-b border-silver/40 pb-1 text-bone transition-colors hover:border-gold hover:text-gold-hi">
              Our story
            </Link>
            <Link to="/team" className="border-b border-silver/40 pb-1 text-bone transition-colors hover:border-gold hover:text-gold-hi">
              Meet the barbers
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
