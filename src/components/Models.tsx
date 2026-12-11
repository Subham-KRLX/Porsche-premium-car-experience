"use client";

import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FadeImage } from "@/components/FadeImage";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { modelAction, models } from "@/lib/models";

gsap.registerPlugin(ScrollTrigger);

export const Models = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
        const pin = gsap.fromTo(
          sectionRef.current,
          { x: 0 },
          {
            x: "-400vw",
            ease: "none",
            duration: 1,
            scrollTrigger: {
            trigger: triggerRef.current,
            start: "top top",
            end: "2000 top",
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
          },
        }
      );
      return () => pin.kill();
    }, triggerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div id="models" className="overflow-hidden">
        <div ref={triggerRef}>
          <div ref={sectionRef} className="flex flex-row relative h-screen w-[500vw]">
            {/* Header Slide */}
          <div className="h-screen w-screen flex flex-col justify-center px-6 md:px-20">
            <h2 className="text-6xl sm:text-8xl md:text-[12rem] font-heading font-bold tracking-tighter uppercase leading-none">
              The <span className="text-porsche-red">Lineup</span>
            </h2>
            <p className="max-w-xl text-lg md:text-xl text-zinc-400 mt-8 tracking-wide">
              From the iconic 911 to the all-electric Taycan. Every Porsche is a sports car. Explore our range of high-performance models.
            </p>
          </div>

          {/* Model Slides */}
          {models.map((model, index) => (
            <div key={model.id} className="h-screen w-screen relative flex items-center justify-center p-4 pt-24 md:p-20">
              <div className="relative w-full h-full group overflow-hidden border border-white/10">
                <FadeImage
                  src={model.image}
                  alt={model.alt}
                  fill
                  priority={index === 0}
                  loading={index === 0 ? undefined : "eager"}
                  sizes="(max-width: 768px) 100vw, 90vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105 brightness-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />
                
                <div className="absolute bottom-8 left-6 right-6 md:bottom-20 md:left-20 md:right-20">
                  <span className="text-porsche-red uppercase tracking-[0.3em] font-bold text-sm mb-4 block">
                    {model.tagline}
                  </span>
                  <h3 className="text-4xl sm:text-6xl md:text-8xl font-heading font-bold uppercase mb-4 leading-none">
                    {model.name}
                  </h3>
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                      <span className="text-base md:text-xl font-light text-zinc-300 tracking-widest uppercase">
                        {model.price}
                      </span>
                      <Link href={modelAction(model.id).href} className="flex items-center space-x-3 text-sm font-bold uppercase tracking-widest hover:text-porsche-red transition-colors group">
                        <span>{modelAction(model.id).label}</span>
                        <ArrowRight size={18} className="transition-transform group-hover:translate-x-2" />
                      </Link>
                    </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
