import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Shop } from "@/components/Shop";

export const metadata: Metadata = {
  title: "Shop | Ignition",
  description: "Things to keep in a 911.",
};

export default function ShopPage() {
  return (
    <>
      <main className="page">
        <Shop />
      </main>
      <Footer />
    </>
  );
}
