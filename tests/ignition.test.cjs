const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const ts = require("typescript");

const source = readFileSync(resolve(__dirname, "../src/lib/ignition.ts"), "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } });
const lib = {};
new Function("exports", outputText)(lib);

const steps = Array.from({ length: 1001 }, (_, i) => i / 1000);

test("the camera moves without jumps and never enters the car", () => {
  let last;
  for (const p of steps) {
    const pose = lib.cameraAt(p);
    for (const value of [pose.angle, pose.radius, pose.height, ...pose.look, ...pose.shift]) {
      assert.ok(Number.isFinite(value), `bad camera value at ${p}`);
    }
    assert.ok(pose.radius > 4, `camera too close at ${p}`);
    assert.ok(pose.height > 0.3, `camera below the road at ${p}`);
    if (last) assert.ok(Math.abs(pose.angle - last.angle) < 0.06, `camera jump at ${p}`);
    last = pose;
  }
});

test("the camera is clamped outside the story", () => {
  assert.deepEqual(lib.cameraAt(-1), lib.cameraAt(0));
  assert.deepEqual(lib.cameraAt(5), lib.cameraAt(1));
});

test("the X-ray is closed at both ends and fully open in the middle", () => {
  assert.equal(lib.scanPosition(0), lib.SCAN_EDGE);
  assert.equal(lib.scanPosition(0.48), -lib.SCAN_EDGE);
  assert.equal(lib.scanPosition(0.7), lib.SCAN_EDGE);
});

test("gears follow the story in order, and each button lands in its own gear", () => {
  let last = 0;
  for (const p of steps) {
    const gear = lib.gearAt(p);
    assert.ok(gear >= last);
    last = gear;
  }
  lib.GEARS.forEach((gear, i) => assert.equal(lib.gearAt(gear.stop), i));
});

test("chapter texts never overlap", () => {
  for (const p of steps) {
    const shown = lib.GEARS.filter((gear) => lib.within(p, gear.from, gear.to) > 0.5);
    assert.ok(shown.length <= 1, `two chapters at ${p}`);
  }
});

test("the rev counter is zero when off, idles when still and stays on the dial", () => {
  assert.equal(lib.targetRpm({ started: false, speed: 1, progress: 0.7 }), 0);
  assert.equal(lib.targetRpm({ started: true, speed: 0, progress: 0 }), lib.IDLE_RPM);
  for (const p of steps) {
    assert.ok(lib.targetRpm({ started: true, speed: 1, progress: p }) <= lib.MAX_RPM);
  }
});

test("the car only drives in the tunnel, and not with reduced motion", () => {
  assert.equal(lib.roadSpeed({ progress: 0.2, speed: 1, reducedMotion: false }), 0);
  assert.ok(lib.roadSpeed({ progress: 0.7, speed: 0, reducedMotion: false }) > 0);
  assert.equal(lib.roadSpeed({ progress: 0.7, speed: 1, reducedMotion: true }), 0);
});
