import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { CalendarPlus, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { buildIcs, downloadIcs } from "@/lib/calendar";
import { formatClock, formatDateLong } from "@/lib/time";
import { formatPrice, type Service } from "@/data/services";
import { fullAddress, whatsappLink } from "@/config/site";

interface Props {
  mode: "online" | "whatsapp";
  reference?: string;
  service: Service;
  barberName: string;
  date: string;
  start: number;
  name: string;
  whatsappMessage: string;
  onReset: () => void;
}

/** Shown after a booking is saved (online) or after the WhatsApp request is opened (fallback mode). */
export function Confirmation({ mode, reference, service, barberName, date, start, name, whatsappMessage, onReset }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);

  const when = `${formatDateLong(date)}, ${formatClock(start)}`;
  const online = mode === "online";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-[2rem] border border-gold/35 bg-char p-7 sm:p-12"
    >
      <div aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(236,216,160,0.18),transparent)]" />
      <motion.span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gold text-ink"
        initial={{ scale: 0, rotate: -40 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.2 }}
      >
        <Check className="h-7 w-7" />
      </motion.span>

      <h2 ref={heading} tabIndex={-1} className="display mt-8 text-[clamp(2.6rem,6vw,5rem)] text-bone outline-none">
        {online ? "You're booked." : "Almost there."}
      </h2>
      <p className="mt-4 max-w-[48ch] text-lg text-bone/75" role="status">
        {online
          ? `Thanks, ${name.split(" ")[0]}. Your chair is reserved. Please arrive five minutes early.`
          : "Your request is ready in WhatsApp. Send the message there and we'll reply to confirm your time. Nothing is booked until we confirm."}
      </p>

      <dl className="mt-10 grid gap-x-10 gap-y-5 border-t border-silver/15 pt-8 sm:grid-cols-2">
        {online && reference && (
          <div>
            <dt className="text-sm text-ash">Booking reference</dt>
            <dd className="text-gold-metal mt-1 text-2xl font-medium tracking-wider">{reference}</dd>
          </div>
        )}
        <div>
          <dt className="text-sm text-ash">Service</dt>
          <dd className="mt-1 text-bone">
            {service.name} <span className="text-ash">({formatPrice(service.price)})</span>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ash">Barber</dt>
          <dd className="mt-1 text-bone">{barberName}</dd>
        </div>
        <div>
          <dt className="text-sm text-ash">When</dt>
          <dd className="mt-1 text-bone">{when}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-sm text-ash">Where</dt>
          <dd className="mt-1 text-bone">{fullAddress}</dd>
        </div>
      </dl>

      <div className="mt-10 flex flex-wrap gap-3">
        {online && reference && (
          <Button
            onClick={() =>
              downloadIcs(
                `our-planet-${reference}.ics`,
                buildIcs({
                  reference,
                  title: `${service.name} at Our Planet Barbershop`,
                  date,
                  start,
                  duration: service.duration,
                  description: `Booking ${reference} with ${barberName}. ${formatPrice(service.price)}.`,
                }),
              )
            }
            icon={<CalendarPlus className="h-4 w-4" />}
          >
            Add to calendar
          </Button>
        )}
        <Button href={whatsappLink(whatsappMessage)} external variant={online ? "line" : "gold"} icon={<WhatsAppIcon className="h-5 w-5" />}>
          {online ? "Send details on WhatsApp" : "Open WhatsApp again"}
        </Button>
        <Button variant="quiet" onClick={onReset} className="ml-2">
          Book another appointment
        </Button>
      </div>
    </motion.div>
  );
}
