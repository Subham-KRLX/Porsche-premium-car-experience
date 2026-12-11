"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EngineMap } from "@/components/EngineMap";
import { FadeImage } from "@/components/FadeImage";
import { modelAction, models } from "@/lib/models";

/** Every car's story starts with where its engine sits. */
export function Models() {
  const [current, setCurrent] = useState(0);

  return (
    <section id="models" className="lineup" aria-labelledby="lineup-title">
      <div className="lineup-photos" aria-hidden="true">
        {models.map((model, i) => (
          <div key={model.id} className={i === current ? "is-current" : ""}>
            <FadeImage src={model.image} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: model.focus }} />
          </div>
        ))}
      </div>
      <h2 id="lineup-title">Where do you want the engine?</h2>
      <ul>
        {models.map((model, i) => {
          const action = modelAction(model.id);
          return (
            <li key={model.id} className={i === current ? "is-current" : ""} onPointerEnter={(event) => event.pointerType === "mouse" && setCurrent(i)}>
              <h3>
                <button type="button" className="display" aria-expanded={i === current} aria-controls={`lineup-${model.id}`} onClick={() => setCurrent(i)}>
                  {model.place}
                </button>
              </h3>
              <div id={`lineup-${model.id}`} className="lineup-detail" inert={i !== current}>
                <div>
                  <EngineMap engine={model.engine} />
                  <div>
                    <strong>{model.name}</strong>
                    <p>{model.note}</p>
                    <Link href={action.href} className="text-link">
                      {action.label} <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
