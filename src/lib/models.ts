export type Engine = "front" | "middle" | "rear" | "both";

/** The cars on the home page, the models page and the request form. */
export const models: {
  id: string;
  name: string;
  engine: Engine;
  place: string;
  note: string;
  image: string;
  alt: string;
  focus: string;
}[] = [
  {
    id: "911",
    name: "911 Carrera GTS",
    engine: "rear",
    place: "Behind you",
    note: "A flat six, hung out past the rear axle. It should not work. Sixty years of 911s say it does.",
    image: "https://images.unsplash.com/photo-1614605637622-84a362f981f1?auto=format&fit=crop&q=80&w=2400",
    alt: "Rear view of a dark Porsche 911 on a city street",
    focus: "50% 55%",
  },
  {
    id: "718",
    name: "718 Cayman GT4",
    engine: "middle",
    place: "Right behind the seats",
    note: "A flat six between the axles, where the weight turns most easily.",
    image: "/porsche-718-cayman-gt4.webp",
    alt: "Red Porsche 718 Cayman GT4 on a country road",
    focus: "50% 70%",
  },
  {
    id: "taycan",
    name: "Taycan Turbo S",
    engine: "both",
    place: "At both ends",
    note: "No engine at all. One electric motor for the front wheels, another for the rear.",
    image: "https://images.unsplash.com/photo-1570374910698-6db3d787e6fb?auto=format&fit=crop&q=80&w=2400",
    alt: "White Porsche Taycan Turbo S in a dark showroom",
    focus: "50% 78%",
  },
  {
    id: "cayenne",
    name: "Cayenne Turbo E‑Hybrid",
    engine: "front",
    place: "Up front",
    note: "A twin-turbo V8 under the bonnet, with an electric motor to help it along.",
    image: "/cayenne.webp",
    alt: "Dark blue Porsche Cayenne with gold wheels in the rain",
    focus: "50% 60%",
  },
];

/** Only the 911 has a studio, so the other cars lead to the request form. */
export const modelAction = (id: string) =>
  id === "911"
    ? { href: "/studio", label: "Build a 911" }
    : { href: `/?model=${id}#booking`, label: "Request a drive" };
