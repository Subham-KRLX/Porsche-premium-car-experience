/** The first five match the colours on the home page, which links here with the one you picked. */
export const PAINTS = [
  { id: "red", name: "Guards Red", color: "#ab0a10", metal: 0 },
  { id: "silver", name: "GT Silver", color: "#83868b", metal: 0.62 },
  { id: "blue", name: "Riviera Blue", color: "#0a72b8", metal: 0 },
  { id: "yellow", name: "Speed Yellow", color: "#e8a800", metal: 0 },
  { id: "black", name: "Black", color: "#0a0a0c", metal: 0 },
  { id: "white", name: "Grand Prix White", color: "#d9d7cf", metal: 0 },
  { id: "green", name: "Irish Green", color: "#0c4a22", metal: 0 },
] as const;

/** `textured` keeps the wheel's own finish. Otherwise the whole wheel takes `color`. */
export const WHEELS = [
  { id: "classic", name: "Black centre", color: "#26262a", textured: true },
  { id: "polished", name: "Polished", color: "#9a9da3", textured: false },
  { id: "gold", name: "Gold", color: "#8f6c30", textured: false },
] as const;

export const HEIGHTS = [
  { id: "standard", name: "Standard" },
  { id: "lowered", name: "Lowered" },
] as const;

export const STORAGE_KEY = "porsche-911-studio.garage.v2";
export const MAX_BUILDS = 12;
export const DEFAULT_CONFIG: Configuration = {
  paint: "red",
  wheels: "classic",
  height: "standard",
};

export type Configuration = {
  paint: (typeof PAINTS)[number]["id"];
  wheels: (typeof WHEELS)[number]["id"];
  height: (typeof HEIGHTS)[number]["id"];
};

export type SavedBuild = {
  id: string;
  name: string;
  config: Configuration;
  updatedAt: string;
  /** A small photo of the car, taken when it was saved. */
  picture?: string;
};

type GarageStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function isConfiguration(value: unknown): value is Configuration {
  if (!value || typeof value !== "object") return false;
  const config = value as Configuration;
  return (
    PAINTS.some((item) => item.id === config.paint) &&
    WHEELS.some((item) => item.id === config.wheels) &&
    HEIGHTS.some((item) => item.id === config.height)
  );
}

export function selections(config: Configuration) {
  return {
    paint: PAINTS.find((item) => item.id === config.paint)!,
    wheels: WHEELS.find((item) => item.id === config.wheels)!,
    height: HEIGHTS.find((item) => item.id === config.height)!,
  };
}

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
    Number.isFinite(Date.parse(build.updatedAt)) &&
    (build.picture === undefined ||
      (typeof build.picture === "string" && /^data:image\/(jpeg|png);base64,/.test(build.picture)))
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
    data?.version !== 2 ||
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
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, builds: next }));
  return next;
}

export function removeBuild(storage: GarageStorage, id: string): SavedBuild[] {
  const next = readGarage(storage).filter((build) => build.id !== id);
  storage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, builds: next }));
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
