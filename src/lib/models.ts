/** The cars shown on the home page and the models page. */
export const models = [
  {
    id: "718",
    name: "718 Cayman GT4",
    tagline: "Pure Performance.",
    image: "/porsche-718-cayman-gt4.webp",
    alt: "Red Porsche 718 Cayman GT4 on a country road",
    price: "From $106,500",
  },
  {
    id: "911",
    name: "911 Carrera GTS",
    tagline: "The Benchmark.",
    image: "https://images.unsplash.com/photo-1614605637622-84a362f981f1?auto=format&fit=crop&q=80&w=1600",
    alt: "Rear view of a dark grey Porsche 911 on a city street",
    price: "From $164,900",
  },
  {
    id: "taycan",
    name: "Taycan Turbo S",
    tagline: "Electric Soul.",
    image: "https://images.unsplash.com/photo-1777197503545-46245551cbb3?auto=format&fit=crop&q=80&w=1600",
    alt: "Dark grey Porsche Taycan parked outdoors near trees",
    price: "From $209,000",
  },
  {
    id: "cayenne",
    name: "Cayenne Turbo E-Hybrid",
    tagline: "Versatile Power.",
    image: "https://images.drivespark.com/img/2023/08/porsche-canyenne-turbo-e-hybrid-action-shot-1693289347.jpg",
    alt: "Porsche Cayenne Turbo E-Hybrid driving",
    price: "From $157,000",
  },
];

/** Only the 911 has a configurator, so the other cars lead to the request form. */
export const modelAction = (id: string) =>
  id === "911"
    ? { href: "/studio", label: "Configure" }
    : { href: "/#booking", label: "Request a drive" };
