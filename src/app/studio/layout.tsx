import type { Metadata } from "next";
import "./studio.css";

export const metadata: Metadata = {
  title: "911 Studio | Porsche Premium Experience",
  description:
    "An independent 911 configuration study. Explore paint, wheels and trim, and save your builds on this device.",
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="studio">{children}</div>;
}
