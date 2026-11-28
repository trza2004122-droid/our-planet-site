import { useEffect, useRef, useState } from "react";
import { useFinePointer, usePrefersReducedMotion } from "@/hooks/useMedia";

/**
 * Two-part cursor: a precise gold dot and a lagging silver ring.
 * The ring grows over anything interactive; elements can show a word
 * inside the ring with data-cursor="View" (gallery), "Drag", etc.
 */
export function Cursor() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [mode, setMode] = useState<"idle" | "link" | "label" | "hidden">("hidden");

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let raf = 0;
    let visible = false;

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        setMode("idle");
      }
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor], a, button, [role='button'], label, select, summary",
      );
      if (target?.dataset.cursor) {
        setLabel(target.dataset.cursor);
        setMode("label");
      } else if (target) {
        setMode("link");
      } else {
        setMode("idle");
      }
    };
    const onLeave = () => {
      visible = false;
      setMode("hidden");
    };
    const loop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.18;
      ringPos.y += (pos.y - ringPos.y) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  const ringSize = mode === "label" ? 92 : mode === "link" ? 54 : 34;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[200]">
      <div
        ref={ring}
        className="absolute left-0 top-0 will-change-transform"
        style={{ opacity: mode === "hidden" ? 0 : 1, transition: "opacity .3s" }}
      >
        <div
          className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[0.72rem] font-medium text-ink"
          style={{
            width: ringSize,
            height: ringSize,
            borderColor: mode === "label" ? "transparent" : "rgba(201,201,206,.55)",
            background: mode === "label" ? "var(--color-gold-hi)" : mode === "link" ? "rgba(236,216,160,.08)" : "transparent",
            transition:
              "width .45s var(--ease-expo), height .45s var(--ease-expo), background-color .3s, border-color .3s",
          }}
        >
          <span style={{ opacity: mode === "label" ? 1 : 0, transition: "opacity .2s" }}>{label}</span>
        </div>
      </div>
      <div
        ref={dot}
        className="absolute left-0 top-0 will-change-transform"
        style={{ opacity: mode === "hidden" || mode === "label" ? 0 : 1, transition: "opacity .2s" }}
      >
        <div className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-hi" />
      </div>
    </div>
  );
}
