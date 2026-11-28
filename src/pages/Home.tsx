import { Link } from "react-router-dom";
import { Page } from "@/components/layout/Page";
import { Hero } from "@/components/home/Hero";
import { Intro } from "@/components/home/Intro";
import { GalleryReel } from "@/components/home/GalleryReel";
import { Testimonials } from "@/components/home/Testimonials";
import { BookingCta } from "@/components/home/BookingCta";
import { PackageList } from "@/components/services/PackageList";
import { OfferBand } from "@/components/services/OfferBand";
import { SectionHead } from "@/components/ui/SectionHead";
import { packages } from "@/data/services";
import { site } from "@/config/site";

export default function Home() {
  return (
    <Page
      path="/"
      title="Our Planet Barbershop — Premium grooming in Heliopolis, Cairo"
      description={site.description}
    >
      <Hero />
      <Intro />

      <section aria-labelledby="packages-title" className="container-x py-24 sm:py-32">
        <SectionHead
          id="packages-title"
          title="Signature packages"
          ar="الباكدجات"
          aside={
            <>
              <p>Combined rituals, priced as one visit. Hover a package to see it, click to book it.</p>
              <Link to="/services" className="mt-4 inline-block border-b border-silver/40 pb-1 text-bone hover:border-gold hover:text-gold-hi">
                See the full menu
              </Link>
            </>
          }
        />
        <div className="mt-14 sm:mt-20">
          <PackageList items={packages} />
        </div>
      </section>

      <OfferBand />
      <GalleryReel />
      <Testimonials />
      <BookingCta />
    </Page>
  );
}
