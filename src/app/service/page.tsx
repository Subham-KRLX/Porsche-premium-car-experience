import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Workshop } from "@/components/Workshop";

export const metadata: Metadata = {
  title: "Workshop | Ignition",
  description: "Scroll to take a 1975 911 Turbo apart and put it back together.",
};

export default function ServicePage() {
  return (
    <>
      <main>
        <Workshop />
      </main>
      <Footer />
    </>
  );
}
