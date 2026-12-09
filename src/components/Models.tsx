"use client";

import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FadeImage } from "@/components/FadeImage";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

const models = [
  {
    id: "718",
    name: "718 Cayman GT4",
    tagline: "Pure Performance.",
    image: "/porsche-718-cayman-gt4.webp",
    alt: "Red Porsche 718 Cayman GT4 on a country road",
    price: "From $106,500",
  },
  {
    id: "911",
    name: "911 Carrera GTS",
    tagline: "The Benchmark.",
    image: "https://images.unsplash.com/photo-1614605637622-84a362f981f1?auto=format&fit=crop&q=80&w=1600",
    alt: "Rear view of a dark grey Porsche 911 on a city street",
    price: "From $164,900",
  },
  {
    id: "taycan",
    name: "Taycan Turbo S",
    tagline: "Electric Soul.",
    image: "https://images.unsplash.com/photo-1777197503545-46245551cbb3?auto=format&fit=crop&q=80&w=1600",
    alt: "Dark grey Porsche Taycan parked outdoors near trees",
    price: "From $209,000",
  },
  {
    id: "cayenne",
    name: "Cayenne Turbo E-Hybrid",
    tagline: "Versatile Power.",
    image: "https://images.drivespark.com/img/2023/08/porsche-canyenne-turbo-e-hybrid-action-shot-1693289347.jpg",
    alt: "Porsche Cayenne Turbo E-Hybrid driving",
    price: "From $157,000",
  },
];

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
                      <Link href={model.id === "911" ? "/studio" : "/models"} className="flex items-center space-x-3 text-sm font-bold uppercase tracking-widest hover:text-porsche-red transition-colors group">
                        <span>Configure</span>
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
