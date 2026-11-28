import { Page } from "@/components/layout/Page";
import { PageHeader } from "@/components/layout/PageHeader";
import { OfferBand } from "@/components/services/OfferBand";
import { PackageCards } from "@/components/services/PackageCards";
import { MenuTabs } from "@/components/services/MenuTabs";
import { SectionHead } from "@/components/ui/SectionHead";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { laserNote, packages } from "@/data/services";
import { whatsappLink } from "@/config/site";

export default function Services() {
  return (
    <Page
      path="/services"
      title="Services & Prices"
      description="Full price list for Our Planet Barbershop: haircuts from 250 EGP, beard trims, CHI, L'Oréal and Olaplex treatments, Hydrafacial, manicure, pedicure and signature packages."
    >
      <PageHeader title="Services & prices." ar="قائمة الأسعار">
        Every price on this page is the price you pay at the chair, in Egyptian pounds. Packages combine our most
        requested services at a better rate. Tap any service to book it.
      </PageHeader>

      <OfferBand />

      <section aria-labelledby="packages-title" className="container-x py-24 sm:py-32">
        <SectionHead id="packages-title" title="Signature packages" ar="الباكدجات" aside={<p>Combined rituals, priced as one visit.</p>} />
        <div className="mt-14">
          <PackageCards items={packages} />
        </div>
      </section>

      <section aria-labelledby="menu-title" className="container-x pb-28 sm:pb-40">
        <SectionHead id="menu-title" title="The full menu" ar="العناية بالشعر والذقن والبشرة" />
        <div className="mt-12">
          <MenuTabs />
        </div>
        <div className="mt-16 flex flex-col items-start gap-6 rounded-[1.75rem] border border-gold/25 bg-char p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <p className="display-sm text-3xl text-bone">Laser hair removal</p>
            <p className="mt-2 max-w-[52ch] text-bone/70">{laserNote}</p>
          </div>
          <Button
            href={whatsappLink("Hello Our Planet, I'd like to ask about laser hair removal.")}
            external
            variant="line"
            icon={<WhatsAppIcon className="h-5 w-5 text-gold" />}
          >
            Ask on WhatsApp
          </Button>
        </div>
      </section>
    </Page>
  );
}
