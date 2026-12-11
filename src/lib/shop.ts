export const products = [
  { id: "model", name: "911 Turbo model, 1:18", price: 120, image: "/turbo.webp", alt: "Red 911 Turbo on a dark floor", focus: "50% 50%" },
  {
    id: "watch",
    name: "Heritage chronograph",
    price: 6500,
    image: "https://shop.porsche.com/_next/image?url=https%3A%2F%2Fimages.ctfassets.net%2F1oyzmkwpf3d5%2F7miPJr0ml0MeG7UF2V9esh%2Fb1680b0c8e373b06f6a5eef6f8e2e215%2F210914_Speedster-Heritage_Downloadblock_.jpg&w=2560&q=75",
    alt: "Chronograph with a brown leather strap in front of a Porsche Speedster",
    focus: "12% 50%",
  },
  { id: "gloves", name: "Driving gloves", price: 250, image: "https://opinari-drivers.com/cdn/shop/products/v4.jpg", alt: "Gloved hand on a Porsche steering wheel", focus: "50% 50%" },
  { id: "bag", name: "Leather backpack", price: 450, image: "https://images.unsplash.com/photo-1642375352724-8b523c67b8be?auto=format&fit=crop&q=80&w=1600", alt: "Black leather backpack on a plinth", focus: "50% 45%" },
];

/** How many of each product, by id. */
export type Bag = Record<string, number>;

export const BAG_KEY = "porsche-shop.bag.v1";
export const MAX_EACH = 9;

/** Reads a saved bag, ignoring anything that is not a real product or a sensible number. */
export function parseBag(raw: string | null): Bag {
  let data: unknown;
  try {
    data = JSON.parse(raw ?? "{}");
  } catch {
    return {};
  }
  if (!data || typeof data !== "object") return {};
  const bag: Bag = {};
  for (const { id } of products) {
    const count = (data as Bag)[id];
    if (Number.isInteger(count) && count > 0) bag[id] = Math.min(count, MAX_EACH);
  }
  return bag;
}

export function changeBag(bag: Bag, id: string, by: number): Bag {
  const count = Math.min(MAX_EACH, Math.max(0, (bag[id] ?? 0) + by));
  const next = { ...bag };
  if (count) next[id] = count;
  else delete next[id];
  return next;
}

export const bagCount = (bag: Bag) => Object.values(bag).reduce((sum, count) => sum + count, 0);
export const bagTotal = (bag: Bag) => products.reduce((sum, { id, price }) => sum + price * (bag[id] ?? 0), 0);

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const money = (amount: number) => currency.format(amount);
