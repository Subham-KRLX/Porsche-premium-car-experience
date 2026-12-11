import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Surfaces } from "@/components/Surfaces";

export const metadata: Metadata = {
  title: "Experience | Ignition",
  description: "Track, road or ice. Pick something to drive on.",
};

export default function ExperiencePage() {
  return (
    <>
      <main>
        <h1 className="sr-only">Track, road or ice</h1>
        <Surfaces />
      </main>
      <Footer />
    </>
  );
}
