const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");
const ts = require("typescript");

function load(file, require) {
  const exports = {};
  const { outputText } = ts.transpileModule(readFileSync(resolve(__dirname, file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  });
  runInNewContext(outputText, { exports, require });
  return exports;
}
const ignition = load("../src/lib/ignition.ts");
const { apartAt, poseAt, chapterOpacity, CHAPTERS } = load("../src/lib/workshop.ts", () => ignition);

test("the car starts and ends in one piece, and is fully apart in between", () => {
  for (const p of [0, 1]) assert.ok(Object.values(apartAt(p)).every((amount) => amount === 0));
  assert.ok(Object.values(apartAt(0.7)).every((amount) => amount === 1));
});

test("only one chapter's text shows at a time", () => {
  for (let p = 0; p <= 1; p += 0.005) {
    const showing = CHAPTERS.filter((_, i) => chapterOpacity(p, i) > 0.02).length;
    assert.ok(showing <= 1, `${showing} chapters at ${p}`);
  }
});

test("the camera moves without jumps", () => {
  let last = poseAt(0, true);
  for (let p = 0.005; p <= 1; p += 0.005) {
    const pose = poseAt(p, true);
    assert.ok(Math.abs(pose.angle - last.angle) < 12, `angle jumps at ${p}`);
    assert.ok(Math.abs(pose.radius - last.radius) < 0.3, `radius jumps at ${p}`);
    last = pose;
  }
});
