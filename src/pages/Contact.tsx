import { useEffect, useRef, useState, type FormEvent } from "react";
import { MapPin, Phone, Navigation, Send } from "lucide-react";
import { Page } from "@/components/layout/Page";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { site, whatsappLink, directionsLink, mapEmbedSrc, fullAddress } from "@/config/site";
import { formatHours, shopNow, weekdayOf } from "@/lib/time";
import { statusLabel, useOpenStatus } from "@/hooks/useOpenStatus";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER = [6, 0, 1, 2, 3, 4, 5];

/** Google map, loaded only when it is about to scroll into view. */
function MapEmbed() {
  const ref = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLoad(true), { rootMargin: "400px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative h-full min-h-[420px] overflow-hidden rounded-[1.75rem] border border-silver/15 bg-char">
      {load ? (
        <iframe
          title={`Map showing ${site.name}, ${fullAddress}`}
          src={mapEmbedSrc}
          className="absolute inset-0 h-full w-full [filter:grayscale(1)_invert(0.92)_contrast(0.9)_brightness(0.95)]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-ash">Loading map</div>
      )}
      <a
        href={directionsLink}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-ink/85 px-5 py-3 text-sm text-bone backdrop-blur hover:text-gold-hi"
      >
        <Navigation className="h-4 w-4 text-gold" aria-hidden="true" /> Get directions
      </a>
    </div>
  );
}

/** Writes a WhatsApp message to the shop. Nothing is stored; WhatsApp opens with the text ready to send. */
function QuickMessage() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 3) {
      setError("Write a short message first.");
      return;
    }
    setError("");
    const text = `${name.trim() ? `Hello, this is ${name.trim()}.\n` : ""}${message.trim()}`;
    window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
  };

  return (
    <form onSubmit={submit} noValidate className="rounded-[1.75rem] border border-silver/15 bg-char p-6 sm:p-8">
      <h2 className="display-sm text-3xl text-bone">Send us a message</h2>
      <p className="mt-2 text-sm text-ash">Opens WhatsApp with your message ready to send.</p>
      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="qm-name" className="text-sm text-bone/80">
            Your name <span className="text-ash">(optional)</span>
          </label>
          <input
            id="qm-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={80}
            className="mt-2 h-12 w-full rounded-xl border border-silver/20 bg-ink px-4 text-bone outline-none transition-colors placeholder:text-ash/60 focus:border-gold"
          />
        </div>
        <div>
          <label htmlFor="qm-message" className="text-sm text-bone/80">
            Message
          </label>
          <textarea
            id="qm-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            maxLength={600}
            aria-invalid={!!error}
            aria-describedby={error ? "qm-error" : undefined}
            className="mt-2 w-full resize-none rounded-xl border border-silver/20 bg-ink px-4 py-3 text-bone outline-none transition-colors focus:border-gold aria-[invalid=true]:border-danger"
          />
          {error && (
            <p id="qm-error" role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
        </div>
      </div>
      <Button type="submit" className="mt-6 w-full" icon={<Send className="h-4 w-4" />}>
        Open in WhatsApp
      </Button>
    </form>
  );
}

export default function Contact() {
  const status = useOpenStatus();
  const today = weekdayOf(shopNow().date);

  return (
    <Page
      path="/contact"
      title="Contact & Opening Hours"
      description={`Visit Our Planet Barbershop at ${fullAddress}. Call ${site.phones[0].display} or WhatsApp ${site.phones[1].display}. Opening hours, directions and map.`}
    >
      <PageHeader title="Visit us." ar="تواصل معنا">
        {site.address.street}, {site.address.area}. Book ahead online and your chair will be waiting, or call to check
        for a free chair today.
      </PageHeader>

      <section aria-label="Contact details" className="container-x pb-28 sm:pb-40">
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-[1.75rem] border border-silver/15 bg-char p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-sm text-ash">
                <MapPin className="h-4 w-4 text-gold" aria-hidden="true" /> Address
              </h2>
              <address className="display-sm mt-3 text-[1.9rem] not-italic text-bone">
                {site.address.street}
                <br />
                {site.address.area}, {site.address.city}
              </address>
              <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block border-b border-silver/40 pb-1 text-bone hover:border-gold hover:text-gold-hi">
                Get directions in Google Maps
              </a>
            </div>

            <div className="rounded-[1.75rem] border border-silver/15 bg-char p-6 sm:p-8">
              <h2 className="flex items-center gap-2 text-sm text-ash">
                <Phone className="h-4 w-4 text-gold" aria-hidden="true" /> Call
              </h2>
              <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {site.phones.map((p) => (
                  <li key={p.e164}>
                    <a href={`tel:${p.e164}`} className="text-lg text-bone hover:text-gold-hi">
                      {p.display}
                    </a>
                    <span className="block text-xs text-ash">{p.label}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  href={whatsappLink(`Hello ${site.shortName}, I'd like to book an appointment.`)}
                  external
                  icon={<WhatsAppIcon className="h-5 w-5" />}
                >
                  Chat on WhatsApp
                </Button>
                {site.social.instagram && (
                  <Button href={site.social.instagram} external variant="line" icon={<InstagramIcon className="h-5 w-5 text-gold" />}>
                    Instagram
                  </Button>
                )}
                {site.social.facebook && (
                  <Button href={site.social.facebook} external variant="line" icon={<FacebookIcon className="h-5 w-5 text-gold" />}>
                    Facebook
                  </Button>
                )}
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-silver/15 bg-char p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm text-ash">Opening hours</h2>
                <p className="flex items-center gap-2 text-sm text-bone/85">
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${status.open ? "bg-ok" : "bg-ash"}`} />
                  {statusLabel(status)}
                </p>
              </div>
              <dl className="mt-4">
                {ORDER.map((d) => (
                  <div key={d} className={`flex justify-between gap-4 border-b border-silver/10 py-2.5 last:border-0 ${d === today ? "text-gold-hi" : "text-bone/85"}`}>
                    <dt>
                      {DAY_NAMES[d]}
                      {d === today && <span className="sr-only"> (today)</span>}
                    </dt>
                    <dd>{formatHours(site.hours[d])}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-ash">Times shown in Cairo time.</p>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="flex-1">
              <MapEmbed />
            </div>
            <QuickMessage />
          </div>
        </div>
      </section>
    </Page>
  );
}
