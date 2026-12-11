import type { Metadata } from "next";
import "./studio.css";

export const metadata: Metadata = {
  title: "911 Studio | Ignition",
  description: "Paint a 1975 911 Turbo, change its wheels and ride height, and park it in your garage.",
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
