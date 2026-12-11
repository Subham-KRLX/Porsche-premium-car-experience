const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");
const ts = require("typescript");

const shop = {};
runInNewContext(
  ts.transpileModule(readFileSync(resolve(__dirname, "../src/lib/shop.ts"), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  { exports: shop },
);
const { parseBag, changeBag, bagCount, bagTotal, MAX_EACH } = shop;

test("adding and removing keeps the count and total right", () => {
  let bag = changeBag({}, "gloves", 1);
  bag = changeBag(bag, "gloves", 1);
  bag = changeBag(bag, "model", 1);
  assert.equal(bagCount(bag), 3);
  assert.equal(bagTotal(bag), 250 * 2 + 120);
  bag = changeBag(bag, "gloves", -2);
  assert.equal("gloves" in bag, false);
  assert.equal(bagTotal(bag), 120);
});

test("a product cannot go below zero or over the limit", () => {
  assert.equal(bagCount(changeBag({}, "model", -1)), 0);
  assert.equal(changeBag({ model: MAX_EACH }, "model", 1).model, MAX_EACH);
});

test("a damaged saved bag is read as empty or cleaned, never trusted", () => {
  for (const raw of [null, "", "{broken", "null", "[]", "5"]) assert.equal(bagCount(parseBag(raw)), 0);
  const bag = parseBag(JSON.stringify({ model: 2, hack: 5, gloves: -1, watch: 1.5, bag: 999 }));
  assert.equal(JSON.stringify(bag), JSON.stringify({ model: 2, bag: MAX_EACH }));
});
