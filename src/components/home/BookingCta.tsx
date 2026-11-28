import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion, useMedia } from "@/hooks/useMedia";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { site, whatsappLink } from "@/config/site";
import { bookingMode } from "@/lib/booking";

const PlanetScene = lazy(() => import("@/components/three/PlanetScene"));

const hasWebGL = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

/** Static fallback planet (touch devices, reduced motion, no WebGL) */
function FlatPlanet() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" className="block aspect-square w-full">
      <defs>
        <radialGradient id="flat-sphere" cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#3b3b40" />
          <stop offset="0.6" stopColor="#0c0c0e" />
        </radialGradient>
        <linearGradient id="flat-gold" x1="0" x2="1">
          <stop offset="0" stopColor="#8a6a2e" />
          <stop offset="0.45" stopColor="#ecd8a0" />
          <stop offset="1" stopColor="#8a6a2e" />
        </linearGradient>
      </defs>
      <g transform="rotate(-16 200 200)">
        <path d="M 22 200 A 178 44 0 0 1 378 200" fill="none" stroke="url(#flat-gold)" strokeWidth="11" opacity="0.55" />
      </g>
      <circle cx="200" cy="200" r="92" fill="url(#flat-sphere)" />
      <g transform="rotate(-16 200 200)">
        <path d="M 22 200 A 178 44 0 0 0 378 200" fill="none" stroke="url(#flat-gold)" strokeWidth="11" />
      </g>
    </svg>
  );
}

export function BookingCta() {
  const reduced = usePrefersReducedMotion();
  const wide = useMedia("(min-width: 768px)");
  const holder = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const want3d = wide && !reduced && near && hasWebGL();

  useEffect(() => {
    if (!holder.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(holder.current);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden border-t border-silver/10">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_70%_at_75%_50%,rgba(200,161,90,0.12),transparent_70%)]" />
      <div className="container-x relative grid items-center gap-8 py-24 sm:py-32 md:grid-cols-2">
        <div className="relative z-10">
          <SplitReveal as="h2" text="Your chair is waiting." className="display block text-[clamp(3rem,7.2vw,7.8rem)] text-bone" />
          <p className="mt-7 max-w-[40ch] text-lg text-bone/75">
            {bookingMode === "online"
              ? "Choose a service, a barber and a time. It takes about a minute, and you'll get a booking reference straight away."
              : "Choose a service, a barber and a time. It takes about a minute, and we'll confirm your appointment on WhatsApp."}
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnetic className="block sm:inline-block">
              <Button to="/book" size="lg" className="w-full sm:w-auto">
                Book your experience
              </Button>
            </Magnetic>
            <Button
              href={whatsappLink(`Hello ${site.shortName}, I'd like to book an appointment.`)}
              external
              variant="line"
              size="lg"
              icon={<WhatsAppIcon className="h-5 w-5 text-gold" />}
            >
              WhatsApp us
            </Button>
          </div>
        </div>

        <div ref={holder} className="relative mx-auto w-full max-w-[640px]">
          <div className={`transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}>
            <FlatPlanet />
          </div>
          {want3d && (
            <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}>
              <Suspense fallback={null}>
                <PlanetScene active={visible} onReady={() => setReady(true)} />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
