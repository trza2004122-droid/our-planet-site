import { useEffect, useRef, type RefObject } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Phone, MapPin } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/BrandIcons";
import { navItems } from "@/config/nav";
import { site, whatsappLink, directionsLink, fullAddress, primaryPhone } from "@/config/site";
import { useAppState } from "@/context/AppState";
import { usePrefersReducedMotion } from "@/hooks/useMedia";

const ease = [0.76, 0, 0.24, 1] as const;

/** Full-screen menu that opens as a widening circle of light from the menu button. */
export function MobileMenu({ onClose, returnFocus }: { onClose: () => void; returnFocus: RefObject<HTMLButtonElement | null> }) {
  const { lenis } = useAppState();
  const reduced = usePrefersReducedMotion();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lenis?.stop();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const first = panel.current?.querySelector<HTMLElement>("a");
    first?.focus({ preventScroll: true });
    const focusTarget = returnFocus.current;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        // Keep focus inside the menu (the close button lives in the header).
        const nodes = [
          focusTarget,
          ...Array.from(panel.current.querySelectorAll<HTMLElement>("a, button")),
        ].filter(Boolean) as HTMLElement[];
        const i = nodes.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          nodes[nodes.length - 1].focus();
        } else if (!e.shiftKey && i === nodes.length - 1) {
          e.preventDefault();
          nodes[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevOverflow;
      lenis?.start();
      focusTarget?.focus({ preventScroll: true });
    };
  }, [lenis, onClose, returnFocus]);

  const origin = "calc(100% - clamp(1rem,4.2vw,4rem) - 1.375rem) 2.25rem";

  return (
    <motion.div
      id="mobile-menu"
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-ink lg:hidden"
      initial={reduced ? { opacity: 0 } : { clipPath: `circle(0% at ${origin})` }}
      animate={reduced ? { opacity: 1 } : { clipPath: `circle(150% at ${origin})` }}
      exit={reduced ? { opacity: 0 } : { clipPath: `circle(0% at ${origin})` }}
      transition={{ duration: reduced ? 0.2 : 0.8, ease }}
    >
      {/* the lit mirror, echoed as a faint outline behind the links */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[14vh] h-[72vh] w-[58vw] max-w-[340px] -translate-x-1/2 rounded-full border border-gold/15 shadow-[0_0_120px_10px_rgba(200,161,90,0.08)]" />

      <nav aria-label="Mobile" className="container-x relative flex flex-1 flex-col justify-center pb-8 pt-28">
        <ul className="space-y-1">
          {navItems.map((item, i) => (
            <li key={item.to} className="overflow-hidden">
              <motion.div
                initial={{ y: reduced ? 0 : "105%" }}
                animate={{ y: "0%" }}
                exit={{ y: reduced ? 0 : "-105%", transition: { duration: 0.35, ease } }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.25 + i * 0.06 }}
              >
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `display-sm block py-1 text-[clamp(2.4rem,11vw,3.6rem)] ${isActive ? "text-gold-hi" : "text-bone"}`
                  }
                >
                  {item.label}
                </NavLink>
              </motion.div>
            </li>
          ))}
        </ul>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="mt-8"
        >
          <NavLink
            to="/book"
            onClick={onClose}
            className="inline-flex h-14 w-full items-center justify-center rounded-full bg-[linear-gradient(100deg,#8a6a2e,#ecd8a0_40%,#c8a15a_62%,#f3e3b5_80%,#8a6a2e)] font-medium text-ink wide"
          >
            Book your experience
          </NavLink>
        </motion.div>
      </nav>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, delay: 0.8 }}
        className="container-x relative grid gap-4 border-t border-silver/10 py-6 text-sm text-bone/70 sm:grid-cols-3"
      >
        <a href={`tel:${primaryPhone.e164}`} className="flex items-center gap-2.5 hover:text-bone">
          <Phone className="h-4 w-4 text-gold" aria-hidden="true" /> {primaryPhone.display}
        </a>
        <a href={whatsappLink(`Hello ${site.shortName}, I'd like to book an appointment.`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-bone">
          <WhatsAppIcon className="h-4 w-4 text-gold" /> WhatsApp
        </a>
        <a href={directionsLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-bone">
          <MapPin className="h-4 w-4 text-gold" aria-hidden="true" /> {fullAddress}
        </a>
      </motion.div>
    </motion.div>
  );
}
