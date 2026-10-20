const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");
const ts = require("typescript");

const source = readFileSync(resolve(__dirname, "../src/lib/studio.ts"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
});
const studio = {};
runInNewContext(outputText, { exports: studio });
const {
  DEFAULT_CONFIG,
  PAINTS,
  WHEELS,
  TRIMS,
  BASE_PRICE,
  STORAGE_KEY,
  MAX_BUILDS,
  readGarage,
  saveBuild,
  removeBuild,
  totalPrice,
  isConfiguration,
} = studio;

function storage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
}
const build = (id = "test-build", name = "My 911") => ({
  id,
  name,
  config: { ...DEFAULT_CONFIG },
  updatedAt: "2026-10-20T10:00:00.000Z",
});

test("an empty garage does not create or overwrite storage", () => {
  const store = storage();
  assert.equal(readGarage(store).length, 0);
  assert.equal(store.getItem(STORAGE_KEY), null);
});

test("every valid option combination has the expected itemized price", () => {
  for (const paint of PAINTS)
    for (const wheel of WHEELS)
      for (const trim of TRIMS) {
        const config = { paint: paint.id, wheels: wheel.id, trim: trim.id };
        assert.equal(isConfiguration(config), true);
        assert.equal(
          totalPrice(config),
          BASE_PRICE + paint.price + wheel.price + trim.price,
        );
      }
});

test("unknown or missing configuration choices are rejected", () => {
  for (const input of [
    null,
    {},
    [],
    "white",
    { ...DEFAULT_CONFIG, paint: "invalid" },
    { ...DEFAULT_CONFIG, wheels: null },
    { ...DEFAULT_CONFIG, trim: "invalid" },
  ])
    assert.equal(isConfiguration(input), false);
});

test("saving and reopening preserves selections and trims the name", () => {
  const store = storage();
  saveBuild(store, {
    ...build("first", "  Weekend 911  "),
    config: { paint: "red", wheels: "spyder", trim: "chalk" },
  });
  const saved = readGarage(store)[0];
  assert.equal(saved.name, "Weekend 911");
  assert.equal(saved.config.paint, "red");
  assert.equal(saved.config.wheels, "spyder");
  assert.equal(saved.config.trim, "chalk");
});

test("updating a saved build does not duplicate it or alter other builds", () => {
  const store = storage();
  saveBuild(store, build("one"));
  saveBuild(store, build("two"));
  saveBuild(store, {
    ...build("one", "Renamed"),
    config: { ...DEFAULT_CONFIG, paint: "black" },
  });
  assert.equal(readGarage(store).length, 2);
  assert.equal(
    readGarage(store).find((item) => item.id === "one").name,
    "Renamed",
  );
  assert.equal(
    readGarage(store).find((item) => item.id === "two").config.paint,
    "white",
  );
});

test("delete removes only the requested build and preserves unrelated browser data", () => {
  const store = storage({ important: "keep" });
  saveBuild(store, build("one"));
  saveBuild(store, build("two"));
  removeBuild(store, "one");
  assert.equal(readGarage(store).length, 1);
  assert.equal(readGarage(store)[0].id, "two");
  assert.equal(store.getItem("important"), "keep");
});

for (const raw of [
  "{broken",
  "null",
  JSON.stringify({ version: 2, builds: [] }),
  JSON.stringify({ version: 1, builds: [null] }),
  JSON.stringify({
    version: 1,
    builds: [{ ...build(), config: { paint: "bad" } }],
  }),
  JSON.stringify({ version: 1, builds: [build(), build()] }),
  JSON.stringify({
    version: 1,
    builds: [{ ...build(), updatedAt: "bad-date" }],
  }),
]) {
  test(`invalid garage data is never silently overwritten: ${raw.slice(0, 45)}`, () => {
    const store = storage({ [STORAGE_KEY]: raw });
    assert.throws(() => readGarage(store));
    assert.throws(() => saveBuild(store, build("new")));
    assert.throws(() => removeBuild(store, "test-build"));
    assert.equal(store.getItem(STORAGE_KEY), raw);
  });
}

test("full garages allow edits but reject new builds", () => {
  const store = storage();
  for (let i = 0; i < MAX_BUILDS; i++) saveBuild(store, build(`build-${i}`));
  assert.throws(() => saveBuild(store, build("overflow")), /garage is full/);
  saveBuild(store, build("build-0", "Updated"));
  assert.equal(readGarage(store).length, MAX_BUILDS);
});

test("blank and overlong names do not mutate storage", () => {
  const store = storage();
  for (const name of ["   ", "x".repeat(49)])
    assert.throws(() => saveBuild(store, build("one", name)));
  assert.equal(store.getItem(STORAGE_KEY), null);
});

test("invalid identifiers and timestamps cannot corrupt the saved garage", () => {
  const store = storage();
  assert.throws(() => saveBuild(store, { ...build(), id: "<bad>" }));
  assert.throws(() => saveBuild(store, { ...build(), updatedAt: "invalid" }));
  assert.equal(store.getItem(STORAGE_KEY), null);
});

test("blocked or full browser storage reports failure instead of claiming success", () => {
  const store = storage();
  store.setItem = () => {
    throw new Error("QuotaExceededError");
  };
  assert.throws(() => saveBuild(store, build()), /QuotaExceededError/);
  store.getItem = () => {
    throw new Error("SecurityError");
  };
  assert.throws(() => readGarage(store), /SecurityError/);
});

test("all paint, wheel and view combinations have distinct HTTPS image references", () => {
  const renders = require("../src/lib/studio-renders.json");
  assert.equal(Object.keys(renders).length, PAINTS.length * WHEELS.length * 3);
  assert.equal(
    new Set(Object.values(renders)).size,
    Object.keys(renders).length,
  );
  for (const paint of PAINTS)
    for (const wheel of WHEELS)
      for (const view of ["front", "side", "rear"]) {
        const url = new URL(renders[`${paint.id}-${wheel.id}-${view}`]);
        assert.equal(url.protocol, "https:");
        assert.equal(url.hostname, "prs.porsche.com");
      }
});
