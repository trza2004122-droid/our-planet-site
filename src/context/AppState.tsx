import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type Lenis from "lenis";

interface AppState {
  /** true once the intro loader has finished (or was skipped) */
  introDone: boolean;
  setIntroDone: (v: boolean) => void;
  lenis: Lenis | null;
  setLenis: (l: Lenis | null) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [introDone, setIntroDone] = useState(false);
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const value = useMemo(
    () => ({ introDone, setIntroDone, lenis, setLenis, menuOpen, setMenuOpen }),
    [introDone, lenis, menuOpen],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAppState() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAppState must be used inside <AppStateProvider>");
  return ctx;
}
