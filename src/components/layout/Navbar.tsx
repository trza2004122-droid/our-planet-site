import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { navItems } from "@/config/nav";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/motion/Magnetic";
import { MobileMenu } from "./MobileMenu";
import { useAppState } from "@/context/AppState";

export function Navbar() {
  const { introDone, menuOpen, setMenuOpen } = useAppState();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const last = useRef(0);
  const location = useLocation();
  const menuButton = useRef<HTMLButtonElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - last.current;
    last.current = y;
    setSolid(y > 40);
    if (menuOpen) return;
    if (y > 160 && delta > 4) setHidden(true);
    else if (delta < -4 || y < 160) setHidden(false);
  });

  // Close the menu and reveal the bar whenever the route changes.
  useEffect(() => {
    setMenuOpen(false);
    setHidden(false);
  }, [location.pathname, setMenuOpen]);

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 ${menuOpen ? "z-[65]" : "z-50"}`}
        initial={{ y: -110 }}
        animate={{ y: !introDone || (hidden && !menuOpen) ? -110 : 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div
          className={`absolute inset-0 border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${
            solid && !menuOpen ? "border-silver/10 bg-ink/70 backdrop-blur-xl" : "border-transparent bg-transparent"
          }`}
        />
        <nav aria-label="Main" className="container-x relative flex h-[4.5rem] items-center justify-between gap-6 lg:h-[5.25rem]">
          <Logo className="h-11 lg:h-[3.4rem]" onClick={() => setMenuOpen(false)} />

          <ul className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    `relative block px-3.5 py-2 text-[0.94rem] transition-colors duration-300 ${
                      isActive ? "text-bone" : "text-bone/60 hover:text-bone"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-x-3.5 -bottom-0.5 h-px bg-gold"
                          transition={{ type: "spring", stiffness: 380, damping: 34 }}
                        />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <Magnetic className="hidden sm:inline-block">
              <Button to="/book" size="md">
                Book now
              </Button>
            </Magnetic>
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="relative z-[61] flex h-11 w-11 items-center justify-center rounded-full border border-silver/25 lg:hidden"
            >
              <span className="relative block h-3 w-5">
                <motion.span
                  className="absolute left-0 top-0 block h-px w-5 bg-bone"
                  animate={menuOpen ? { rotate: 45, y: 6 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
                />
                <motion.span
                  className="absolute bottom-0 left-0 block h-px w-5 bg-bone"
                  animate={menuOpen ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
                />
              </span>
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} returnFocus={menuButton} />}
      </AnimatePresence>
    </>
  );
}
