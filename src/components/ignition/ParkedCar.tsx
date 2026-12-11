"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type { Drive } from "@/lib/ignition";
import { SceneBoundary, support3D } from "./support";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** The 3D car standing still, with a photo in its place where 3D is unavailable. It only draws while on screen. */
export function ParkedCar({ drive, label, onReady }: { drive: Drive; label: string; onReady?: () => void }) {
  const [support, setSupport] = useState<"checking" | "full" | "lite" | "none">("checking");
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => setSupport(support3D()), []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const markReady = useCallback(() => {
    setReady(true);
    onReady?.();
  }, [onReady]);

  return (
    <div ref={box} className={`parked ${ready || support === "none" ? "is-ready" : ""}`} role="img" aria-label={label}>
      {support === "none" ? (
        <Image src="/turbo.webp" alt="" fill sizes="100vw" className="object-cover" />
      ) : (
        support !== "checking" && (
          <SceneBoundary onError={() => setSupport("none")}>
            <Scene drive={drive} active={visible} lite={support === "lite"} onReady={markReady} />
          </SceneBoundary>
        )
      )}
    </div>
  );
}
