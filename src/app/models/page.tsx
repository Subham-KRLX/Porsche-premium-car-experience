import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FadeImage } from "@/components/FadeImage";
import { modelAction, models } from "@/lib/models";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = { title: "Models | Ignition" };

export default function ModelsPage() {
  return (
    <>
      <main className="min-h-screen bg-black pb-32 pt-36 md:pt-44">
        <div className="container mx-auto px-6">
          <h1 className="mb-16 text-5xl font-bold tracking-tight sm:text-7xl md:mb-24 md:text-8xl">Four ways to drive.</h1>
          <ul className="space-y-20 md:space-y-32">
            {models.map((model, i) => {
              const action = modelAction(model.id);
              return (
                <li key={model.id} className="group grid items-center gap-8 md:grid-cols-12 md:gap-16">
                  <div className={`relative aspect-video overflow-hidden md:col-span-8 ${i % 2 ? "md:order-2" : ""}`}>
                    <FadeImage
                      src={model.image}
                      alt={model.alt}
                      fill
                      priority={i === 0}
                      sizes="(max-width: 768px) 100vw, 66vw"
                      className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <h2 className="text-3xl font-bold leading-tight md:text-4xl">{model.name}</h2>
                    <p className="mt-3 text-lg text-zinc-400">{model.tagline}</p>
                    <p className="mt-6 text-lg">{model.price}</p>
                    <Link href={action.href} className="mt-6 inline-flex items-center gap-3 border-b border-white/40 pb-1 font-semibold transition-colors hover:border-porsche-red hover:text-porsche-red">
                      {action.label} <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
