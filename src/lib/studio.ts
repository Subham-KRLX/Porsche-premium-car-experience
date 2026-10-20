export const PAINTS = [
  { id: "white", name: "White", color: "#eeeeeb", price: 0 },
  { id: "black", name: "Black", color: "#202124", price: 900 },
  { id: "red", name: "Guards Red", color: "#bd1827", price: 1800 },
  { id: "silver", name: "GT Silver", color: "#a6a8ab", price: 1200 },
] as const;

export const WHEELS = [
  {
    id: "gts",
    name: "Carrera GTS",
    detail: "20 / 21-inch lightweight design",
    price: 0,
  },
  {
    id: "spyder",
    name: "RS Spyder",
    detail: "20 / 21-inch multi-spoke design",
    price: 2400,
  },
] as const;

export const TRIMS = [
  {
    id: "black",
    name: "Black Race-Tex",
    color: "#282828",
    detail: "A focused, understated cabin.",
    price: 0,
  },
  {
    id: "red",
    name: "Black / Bordeaux",
    color: "#63262e",
    detail: "A contrasting leather concept.",
    price: 2800,
  },
  {
    id: "chalk",
    name: "Black / Chalk",
    color: "#c0bcb5",
    detail: "A lighter leather concept.",
    price: 2200,
  },
] as const;

export const BASE_PRICE = 164900;
export const STORAGE_KEY = "porsche-911-studio.garage.v1";
export const MAX_BUILDS = 12;
export const DEFAULT_CONFIG: Configuration = {
  paint: "white",
  wheels: "gts",
  trim: "black",
};

export type Configuration = {
  paint: (typeof PAINTS)[number]["id"];
  wheels: (typeof WHEELS)[number]["id"];
  trim: (typeof TRIMS)[number]["id"];
};

export type SavedBuild = {
  id: string;
  name: string;
  config: Configuration;
  updatedAt: string;
};

type GarageStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function isConfiguration(value: unknown): value is Configuration {
  if (!value || typeof value !== "object") return false;
  const config = value as Configuration;
  return (
    PAINTS.some((item) => item.id === config.paint) &&
    WHEELS.some((item) => item.id === config.wheels) &&
    TRIMS.some((item) => item.id === config.trim)
  );
}

export function selections(config: Configuration) {
  return {
    paint: PAINTS.find((item) => item.id === config.paint)!,
    wheels: WHEELS.find((item) => item.id === config.wheels)!,
    trim: TRIMS.find((item) => item.id === config.trim)!,
  };
}

export function totalPrice(config: Configuration) {
  const { paint, wheels, trim } = selections(config);
  return BASE_PRICE + paint.price + wheels.price + trim.price;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
export const money = (amount: number) => currency.format(amount);

function isSavedBuild(value: unknown): value is SavedBuild {
  if (!value || typeof value !== "object") return false;
  const build = value as SavedBuild;
  return (
    typeof build.id === "string" &&
    /^[a-zA-Z0-9-]{1,80}$/.test(build.id) &&
    typeof build.name === "string" &&
    Boolean(build.name.trim()) &&
    build.name.length <= 48 &&
    isConfiguration(build.config) &&
    typeof build.updatedAt === "string" &&
    Number.isFinite(Date.parse(build.updatedAt))
  );
}

export function readGarage(storage: GarageStorage): SavedBuild[] {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return [];
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(
      "Saved garage data could not be read. Your existing data has not been changed.",
    );
  }
  if (
    data?.version !== 1 ||
    !Array.isArray(data.builds) ||
    data.builds.length > MAX_BUILDS
  ) {
    throw new Error(
      "This garage format is not supported. Your existing data has not been changed.",
    );
  }
  const ids = new Set<string>();
  for (const build of data.builds) {
    if (!isSavedBuild(build) || ids.has(build.id)) {
      throw new Error(
        "A saved build is invalid. Your existing data has not been changed.",
      );
    }
    ids.add(build.id);
  }
  return data.builds;
}

export function saveBuild(
  storage: GarageStorage,
  build: SavedBuild,
): SavedBuild[] {
  if (
    !isConfiguration(build.config) ||
    !build.name.trim() ||
    build.name.trim().length > 48
  ) {
    throw new Error("Enter a build name between 1 and 48 characters.");
  }
  if (!isSavedBuild({ ...build, name: build.name.trim() }))
    throw new Error(
      "This build cannot be saved because its details are invalid.",
    );
  const current = readGarage(storage);
  const exists = current.some((item) => item.id === build.id);
  if (!exists && current.length >= MAX_BUILDS)
    throw new Error(
      "Your garage is full. Remove a build before saving another.",
    );
  const next = [
    { ...build, name: build.name.trim() },
    ...current.filter((item) => item.id !== build.id),
  ];
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, builds: next }));
  return next;
}

export function removeBuild(storage: GarageStorage, id: string): SavedBuild[] {
  const next = readGarage(storage).filter((build) => build.id !== id);
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, builds: next }));
  return next;
}

export function storageMessage(error: unknown) {
  if (error instanceof Error && error.name === "QuotaExceededError")
    return "Browser storage is full. Your build was not saved.";
  if (error instanceof Error && error.name === "SecurityError")
    return "Browser storage is unavailable. You can still configure a car, but saving needs storage access.";
  return error instanceof Error
    ? error.message
    : "The garage is unavailable. Your existing data has not been changed.";
}
