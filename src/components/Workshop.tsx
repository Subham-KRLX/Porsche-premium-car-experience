"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ParkedCar } from "@/components/ignition/ParkedCar";
import { clamp, PAINTS, parkedDrive } from "@/lib/ignition";
import { apartAt, chapterOpacity, poseAt } from "@/lib/workshop";

/** Scrolling takes the car apart, then puts it back together. */
export function Workshop() {
  const section = useRef<HTMLElement>(null);
  const chapters = useRef<(HTMLElement | null)[]>([]);
  const [drive] = useState(() => {
    const parked = parkedDrive(PAINTS[0], poseAt(0, true));
    parked.apart = apartAt(0);
    return parked;
  });

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 900px)");
    let progress = 0;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      const rect = section.current?.getBoundingClientRect();
      if (!rect || rect.bottom < 0) return;
      const target = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
      progress += (target - progress) * (motion.matches ? 1 : 1 - Math.exp(-delta * 7));
      drive.reducedMotion = motion.matches;
      drive.apart = apartAt(progress);
      drive.pose = poseAt(progress, wide.matches);
      chapters.current.forEach((chapter, i) => {
        if (!chapter) return;
        const opacity = chapterOpacity(progress, i);
        chapter.style.opacity = String(opacity);
        chapter.style.visibility = opacity < 0.02 ? "hidden" : "visible";
      });
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [drive]);

  const chapter = (i: number) => (element: HTMLElement | null) => {
    chapters.current[i] = element;
  };

  return (
    <section ref={section} className="workshop" aria-label="A 911 Turbo, taken apart">
      <div className="workshop-stage">
        <ParkedCar drive={drive} label="A red 911 Turbo that comes apart as you scroll" />
        <div className="workshop-shade" aria-hidden="true" />
        <div ref={chapter(0)} className="workshop-text">
          <h1 className="display">Workshop</h1>
          <p>Scroll to take a 911 Turbo apart.</p>
        </div>
        <div ref={chapter(1)} className="workshop-text">
          <h2 className="display">Wider at the back.</h2>
          <p>The rear tyres are fatter than the fronts, and the arches swell out to cover them. All that weight over the rear wheels needs the grip.</p>
        </div>
        <div ref={chapter(2)} className="workshop-text is-right">
          <h2 className="display">Upright eyes.</h2>
          <p>The headlamps stand up in the wings. From the driver&apos;s seat, they show you where the car ends.</p>
        </div>
        <div ref={chapter(3)} className="workshop-text">
          <h2 className="display">There it is.</h2>
          <p>Lift the body and the engine is right at the back, behind the axle, cooled by air instead of water.</p>
        </div>
        <div ref={chapter(4)} className="workshop-text">
          <h2 className="display">Good as new.</h2>
          <p>Every part back where it came from.</p>
          <Link href="/studio" className="button">
            Build your own <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
