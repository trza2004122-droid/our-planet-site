import { Link } from "react-router-dom";
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { site, whatsappLink, directionsLink } from "@/config/site";
import { navItems } from "@/config/nav";
import { formatHours } from "@/lib/time";
import { wordmarkSrc } from "@/lib/asset";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// Saturday-first week, as in Egypt
const ORDER = [6, 0, 1, 2, 3, 4, 5];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-silver/10 bg-ink pt-20 sm:pt-28">
      <div className="container-x grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="display-sm max-w-[16ch] text-[clamp(1.9rem,3.2vw,2.8rem)] text-bone">
            The chair is ready when you are.
          </p>
          <Link to="/book" className="mt-6 inline-block border-b border-gold/60 pb-1 text-gold-hi transition-colors hover:border-gold-hi">
            Book an appointment
          </Link>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-sm text-ash">Visit</h2>
          <address className="mt-3 not-italic leading-relaxed text-bone/85">
            {site.address.street}
            <br />
            {site.address.area}, {site.address.city}
          </address>
          <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-bone/70 underline decoration-silver/30 underline-offset-4 hover:text-bone">
            Get directions
          </a>
          <h2 className="mt-8 text-sm text-ash">Call</h2>
          <ul className="mt-3 space-y-1.5 text-bone/85">
            {site.phones.slice(0, 3).map((p) => (
              <li key={p.e164}>
                <a href={`tel:${p.e164}`} className="hover:text-gold-hi">
                  {p.display}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h2 className="text-sm text-ash">Opening hours</h2>
          <dl className="mt-3 space-y-1.5 text-[0.95rem]">
            {ORDER.map((d) => (
              <div key={d} className="flex justify-between gap-4 text-bone/85">
                <dt className="text-bone/60">{DAYS[d]}</dt>
                <dd>{formatHours(site.hours[d])}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-sm text-ash">Explore</h2>
          <ul className="mt-3 space-y-1.5">
            {navItems.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="text-bone/85 hover:text-gold-hi">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex gap-3">
            {site.social.instagram && (
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-11 w-11 items-center justify-center rounded-full border border-silver/25 text-bone/80 transition-colors hover:border-gold hover:text-gold-hi">
                <InstagramIcon className="h-[18px] w-[18px]" />
              </a>
            )}
            {site.social.facebook && (
              <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-11 w-11 items-center justify-center rounded-full border border-silver/25 text-bone/80 transition-colors hover:border-gold hover:text-gold-hi">
                <FacebookIcon className="h-[18px] w-[18px]" />
              </a>
            )}
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="flex h-11 w-11 items-center justify-center rounded-full border border-silver/25 text-bone/80 transition-colors hover:border-gold hover:text-gold-hi">
              <WhatsAppIcon className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>
      </div>

      {/* Oversized wordmark, cropped by the bottom edge */}
      <div aria-hidden="true" className="relative mt-20 flex justify-center sm:mt-28">
        <img src={wordmarkSrc} alt="" width={652} height={434} loading="lazy" className="w-[92vw] max-w-[1500px] translate-y-[14%] opacity-[0.16]" />
      </div>

      <div className="container-x relative flex flex-col gap-2 border-t border-silver/10 py-6 text-[0.82rem] text-ash sm:flex-row sm:justify-between">
        <p>© {year} {site.name}. All prices in Egyptian pounds.</p>
        <p>{site.address.street}, {site.address.area}</p>
      </div>
    </footer>
  );
}
