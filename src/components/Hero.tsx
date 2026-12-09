"use client";
import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);
export const Hero = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const bgInnerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        // The entrance and the scroll effect animate different elements, so the scroll
        // effect never records the hidden starting state of the entrance.
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .fromTo(bgInnerRef.current, { scale: 1.08 }, { scale: 1, duration: 1.6 })
          .fromTo(titleRef.current, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 0.1)
          .fromTo(subtitleRef.current, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 0.3);

        const scroll = {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        };
        gsap.to(bgRef.current, { scrollTrigger: scroll, scale: 1.1, y: 100 });
        gsap.to(contentRef.current, { scrollTrigger: scroll, opacity: 0, y: -100 });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative h-svh min-h-[600px] w-full flex items-center justify-center overflow-hidden"
    >
      <div ref={bgRef} className="absolute inset-0 z-0">
        <div ref={bgInnerRef} className="absolute inset-0">
          <Image
            src="/porsche-911-gts-hero.webp"
            alt="Porsche 911 Carrera GTS parked on a village road"
            fill
            sizes="100vw"
            className="object-cover object-center brightness-[0.8]"
            priority
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/10 to-black" />
      </div>

      <div ref={contentRef} className="container relative z-10 px-6 text-center">
        <h1
          ref={titleRef}
          className="text-5xl sm:text-7xl md:text-9xl font-heading font-bold tracking-tighter uppercase mb-6 text-glow"
        >
          Over <span className="text-porsche-red italic">75 Years</span>
          <br />
          of Dreams.
        </h1>

        <div ref={subtitleRef} className="max-w-2xl mx-auto space-y-8">
          <p className="text-lg sm:text-xl md:text-2xl text-zinc-200 font-light tracking-wide leading-relaxed">
            Experience the new 911 Carrera GTS. The first road-legal 911 with a lightweight, performance-focused hybrid powertrain.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <Link href="/models" className="group relative px-8 py-4 bg-porsche-red text-white overflow-hidden transition-all duration-300 hover:pr-12">
              <span className="relative z-10 font-bold uppercase tracking-widest text-sm">
                Explore Models
              </span>
              <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300" size={18} />
            </Link>
            <Link href="/#booking" className="px-8 py-4 border border-white/30 bg-black/20 backdrop-blur-sm hover:bg-white hover:text-black transition-all duration-300 uppercase tracking-widest text-sm font-bold">
              Book a Test Drive
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-4" aria-hidden="true">
        <span className="text-[10px] uppercase tracking-[0.3em] text-zinc-400">Scroll</span>
        <div className="w-[1px] h-20 bg-gradient-to-b from-porsche-red to-transparent animate-pulse" />
      </div>
    </section>
  );
};
