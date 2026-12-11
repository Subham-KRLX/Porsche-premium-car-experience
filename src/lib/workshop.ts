import { clamp, lerp, ramp, within, type Piece, type Pose } from "./ignition";

/** Where each chapter's text shows, as a share of the scroll. */
export const CHAPTERS = [
  { from: -1, to: 0.1 },
  { from: 0.18, to: 0.32 },
  { from: 0.4, to: 0.53 },
  { from: 0.61, to: 0.76 },
  { from: 0.92, to: 2 },
] as const;

/** How far each group of parts is off the car. Everything is back on by the end. */
export function apartAt(p: number): Record<Piece, number> {
  const back = 1 - ramp(p, 0.79, 0.92);
  return {
    wheels: ramp(p, 0.1, 0.2) * back,
    trim: ramp(p, 0.33, 0.42) * back,
    glass: ramp(p, 0.33, 0.45) * back,
    shell: ramp(p, 0.54, 0.64) * back,
  };
}

const KEYS = [
  { at: 0, angle: 40, radius: 8, height: 1.3, y: 0.6, x: 0.11 },
  { at: 0.12, angle: 60, radius: 8.6, height: 1.2, y: 0.6, x: 0.11 },
  { at: 0.28, angle: 130, radius: 9, height: 1.2, y: 0.6, x: 0.13 },
  { at: 0.46, angle: 325, radius: 10, height: 1.5, y: 0.9, x: -0.12 },
  { at: 0.68, angle: 500, radius: 10.5, height: 1.9, y: 1.1, x: 0.13 },
  { at: 0.92, angle: 680, radius: 8, height: 1.3, y: 0.5, x: 0.11 },
  { at: 1, angle: 690, radius: 8, height: 1.3, y: 0.5, x: 0.11 },
];

/** `x` moves the car aside for the text, which only wide screens have room for. */
export function poseAt(progress: number, wide: boolean): Pose {
  const p = clamp(progress);
  const next = Math.max(1, KEYS.findIndex((key) => key.at >= p));
  const a = KEYS[next - 1];
  const b = KEYS[next];
  const t = ramp(p, a.at, b.at);
  return {
    angle: lerp(a.angle, b.angle, t),
    radius: lerp(a.radius, b.radius, t),
    height: lerp(a.height, b.height, t),
    look: [0, lerp(a.y, b.y, t), 0],
    shift: wide ? [lerp(a.x, b.x, t), -0.02] : [0, -0.14],
  };
}

export const chapterOpacity = (p: number, i: number) => within(p, CHAPTERS[i].from, CHAPTERS[i].to);
