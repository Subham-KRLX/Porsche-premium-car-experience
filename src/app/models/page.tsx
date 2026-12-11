import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EngineMap } from "@/components/EngineMap";
import { FadeImage } from "@/components/FadeImage";
import { Footer } from "@/components/Footer";
import { modelAction, models } from "@/lib/models";

export const metadata: Metadata = {
  title: "Models | Ignition",
  description: "Four Porsches, told by where the engine sits.",
};

export default function ModelsPage() {
  return (
    <>
      <main className="stack">
        <h1 className="sr-only">Models</h1>
        {models.map((model, i) => {
          const action = modelAction(model.id);
          return (
            <section key={model.id} className="stack-card" aria-label={model.name}>
              <FadeImage src={model.image} alt={model.alt} fill priority={i === 0} sizes="100vw" className="object-cover" style={{ objectPosition: model.focus }} />
              <div className="stack-text">
                <h2 className="display">{model.name}</h2>
                <div>
                  <EngineMap engine={model.engine} />
                  <p>{model.note}</p>
                  <Link href={action.href} className="button">
                    {action.label} <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </main>
      <Footer />
    </>
  );
}
