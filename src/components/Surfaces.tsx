"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FadeImage } from "@/components/FadeImage";

const SURFACES = [
  {
    id: "track",
    name: "Track",
    text: "Brake later than feels right. An instructor sits beside you and says when.",
    image: "https://content-hub.imgix.net/6yf0Xu835Sht3T7FZNNx6H/40dc2936ccc181be3e3464f3dccb3941/a-20steep-20learning-20curve-20the-20porsche-20track-20experience.jpg?w=2064",
    alt: "White Porsche 911 GT3 RS on a race track",
    focus: "48% 50%",
  },
  {
    id: "road",
    name: "Road",
    text: "Nowhere to be, and a long way to get there.",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=2400",
    alt: "Black Porsche Panamera on an empty highway",
    focus: "45% 50%",
  },
  {
    id: "ice",
    name: "Ice",
    text: "Steer with your right foot. Slow hands, long slides, soft snowbanks.",
    image: "https://images.ctfassets.net/gyb9rohhih9s/2mXpF5G2IjRjXoquUZ2LRd/2ede74711a7ace38b7f276a8b378356d/01_PorscheIceExperience_IF_TH_29_01_2025_S_02829_LB.jpg?w=2400",
    alt: "Porsche 911 Dakar sliding through snow",
    focus: "45% 50%",
  },
];

/** Three roads side by side. The one you choose opens up. */
export function Surfaces() {
  const [current, setCurrent] = useState(0);
  return (
    <div className="surfaces">
      {SURFACES.map((surface, i) => (
        <section key={surface.id} className={i === current ? "is-current" : ""} onPointerEnter={(event) => event.pointerType === "mouse" && setCurrent(i)}>
          <div className="surfaces-photo">
            <FadeImage src={surface.image} alt={surface.alt} fill priority={i === 0} sizes="100vw" className="object-cover" style={{ objectPosition: surface.focus }} />
          </div>
          <div className="surfaces-text">
            <h2>
              <button type="button" className="display" aria-expanded={i === current} onClick={() => setCurrent(i)}>
                {surface.name}
              </button>
            </h2>
            <div className="surfaces-detail" inert={i !== current}>
              <p>{surface.text}</p>
              <Link href="/#booking" className="text-link">
                Request a drive <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
