"use client";

import { useEffect } from "react";
import Lenis from "lenis";

let active: Lenis | undefined;

/** Glides to a position. Goes through Lenis when it is running, or the two would fight over the page. */
export function scrollToY(top: number, instant = false) {
  if (active) {
    active.resize(); // The page may have grown since Lenis last measured it.
    active.scrollTo(top, { immediate: instant, duration: 1.6 });
  } else window.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
}

export const SmoothScroll = ({ children }: { children: React.ReactNode }) => {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncMotionPreference = () => {
      active?.destroy();
      active = undefined;
      if (reducedMotion.matches) return;

      active = new Lenis({
        autoRaf: true,
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 2,
        infinite: false,
      });
    };

    syncMotionPreference();
    reducedMotion.addEventListener("change", syncMotionPreference);

    return () => {
      reducedMotion.removeEventListener("change", syncMotionPreference);
      active?.destroy();
      active = undefined;
    };
  }, []);

  return <>{children}</>;
};
