/** Pure maths behind the Ignition scroll story. `p` is always scroll progress from 0 to 1. */

export type Drive = {
  progress: number;
  /** Scroll speed, 0 (still) to 1 (fast). */
  speed: number;
  /** 0 = engine off, 1 = lights fully on. */
  ignition: number;
  started: boolean;
  rpm: number;
  /** Extra turntable rotation from dragging, in radians. */
  spin: number;
  spinSpeed: number;
  /** Metres driven, which moves the tunnel, the road and the wheels together. */
  distance: number;
  paint: Paint;
  reducedMotion: boolean;
  /** Replaces the scroll story's camera, for pages that place it themselves. */
  pose?: Pose;
  rims?: Rims;
  /** 0 = standard ride height, 1 = lowered. */
  drop?: number;
  /** 0 = in one piece, 1 = fully taken apart. One value per group of parts. */
  apart?: Record<Piece, number>;
  /** Takes a small picture of the car. */
  capture?: () => string;
};

export type Rims = { id: string; name: string; detail: string; color: string; textured: boolean };

/** The groups the car comes apart into. */
export type Piece = "shell" | "glass" | "wheels" | "trim";

/** How far each group moves, in metres. Trim and wheels move outward instead of along one line. */
export const APART: Record<Piece, number> = { shell: 0.85, glass: 1.35, wheels: 0.75, trim: 0.6 };

export type Pose = Omit<CameraKey, "at">;

/** A drive that is already parked in the studio with its lights on. */
export const parkedDrive = (paint: Paint, pose: Pose): Drive => ({
  progress: 1,
  speed: 0,
  ignition: 1,
  started: false,
  rpm: 0,
  spin: 0,
  spinSpeed: 0,
  distance: 0,
  paint,
  reducedMotion: false,
  pose,
});

export type Paint = { id: string; name: string; color: string; metal: number };

export const PAINTS: readonly Paint[] = [
  { id: "red", name: "Guards Red", color: "#ab0a10", metal: 0 },
  { id: "silver", name: "GT Silver", color: "#83868b", metal: 0.62 },
  { id: "blue", name: "Riviera Blue", color: "#0a72b8", metal: 0 },
  { id: "yellow", name: "Speed Yellow", color: "#e8a800", metal: 0 },
  { id: "black", name: "Black", color: "#0a0a0c", metal: 0 },
];

/** Each chapter is a gear: where its text shows, and where its shifter button scrolls to. */
export const GEARS = [
  { id: "N", label: "Start", from: -1, to: 0.1, stop: 0 },
  { id: "1", label: "The shape", from: 0.13, to: 0.33, stop: 0.23 },
  { id: "2", label: "The engine", from: 0.37, to: 0.55, stop: 0.47 },
  { id: "3", label: "The drive", from: 0.59, to: 0.8, stop: 0.7 },
  { id: "4", label: "Your 911", from: 0.85, to: 2, stop: 1 },
] as const;

export const IDLE_RPM = 900;
export const MAX_RPM = 8000;

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth 0 to 1 ramp between two edges. */
export function ramp(value: number, from: number, to: number) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** 1 inside a range, fading to 0 just outside it. */
export const within = (p: number, from: number, to: number, fade = 0.03) =>
  ramp(p, from - fade, from) * (1 - ramp(p, to, to + fade));

export const revealAmount = (p: number) => ramp(p, 0.08, 0.16);
export const driveAmount = (p: number) => within(p, 0.62, 0.8, 0.04);
export const studioAmount = (p: number) => ramp(p, 0.82, 0.88);

/** Position along the car where the X-ray scan is. Above it is X-ray, below it is solid. */
export const SCAN_EDGE = 2.5;
export function scanPosition(p: number) {
  const open = ramp(p, 0.34, 0.43) * (1 - ramp(p, 0.54, 0.61));
  return lerp(SCAN_EDGE, -SCAN_EDGE, open);
}

export function gearAt(p: number) {
  let index = 0;
  GEARS.forEach((gear, i) => {
    if (p >= gear.from - 0.02) index = i;
  });
  return index;
}

/** Metres per second in the tunnel. */
export const roadSpeed = (drive: Pick<Drive, "speed" | "progress" | "reducedMotion">) =>
  drive.reducedMotion ? 0 : driveAmount(drive.progress) * (16 + drive.speed * 60);

export function targetRpm(drive: Pick<Drive, "started" | "speed" | "progress">) {
  if (!drive.started) return 0;
  const rpm = IDLE_RPM + driveAmount(drive.progress) * 2600 + drive.speed * 4200;
  return Math.min(MAX_RPM, rpm);
}

type CameraKey = {
  at: number;
  /** Degrees around the car: 0 looks at the nose, 180 at the tail. */
  angle: number;
  radius: number;
  height: number;
  look: readonly [number, number, number];
  /** Moves the picture on screen, as a share of its size, to leave room for text. */
  shift: readonly [number, number];
};

export const CAMERA_KEYS: readonly CameraKey[] = [
  { at: 0, angle: 0, radius: 7, height: 0.8, look: [0, 0.8, 0], shift: [0, 0] },
  { at: 0.09, angle: 0, radius: 6.4, height: 0.75, look: [0, 0.75, 0], shift: [0, 0] },
  { at: 0.16, angle: 38, radius: 6.2, height: 0.75, look: [0, 0.55, 0], shift: [0.13, -0.03] },
  { at: 0.24, angle: 90, radius: 8.2, height: 0.9, look: [0, 0.5, 0], shift: [0.08, -0.1] },
  { at: 0.33, angle: 142, radius: 6.4, height: 1.1, look: [0, 0.5, 0], shift: [0.13, -0.03] },
  { at: 0.42, angle: 222, radius: 7.4, height: 2, look: [0, 0.4, 0], shift: [-0.2, 0.02] },
  { at: 0.5, angle: 206, radius: 6.6, height: 1.7, look: [0, 0.5, -0.4], shift: [-0.19, 0.02] },
  { at: 0.58, angle: 184, radius: 6, height: 1.3, look: [0, 0.6, 0], shift: [0, 0] },
  { at: 0.65, angle: 180, radius: 6.4, height: 1.25, look: [0, 0.9, 1], shift: [0, 0] },
  { at: 0.72, angle: 232, radius: 5.2, height: 0.7, look: [0, 0.65, 0], shift: [0.04, 0] },
  { at: 0.8, angle: 328, radius: 5.6, height: 0.6, look: [0, 0.6, 0], shift: [0.08, 0] },
  { at: 0.88, angle: 402, radius: 7.6, height: 1.25, look: [0, 0.5, 0], shift: [0.11, -0.02] },
  { at: 1, angle: 402, radius: 7.6, height: 1.25, look: [0, 0.5, 0], shift: [0.11, -0.02] },
];

/** Camera pose for a scroll position. It orbits the car, so it never cuts through the body. */
export function cameraAt(progress: number) {
  const p = clamp(progress);
  const next = Math.max(1, CAMERA_KEYS.findIndex((key) => key.at >= p));
  const a = CAMERA_KEYS[next - 1];
  const b = CAMERA_KEYS[next];
  const t = ramp(p, a.at, b.at);
  return {
    angle: (lerp(a.angle, b.angle, t) * Math.PI) / 180,
    radius: lerp(a.radius, b.radius, t),
    height: lerp(a.height, b.height, t),
    look: a.look.map((value, i) => lerp(value, b.look[i], t)) as [number, number, number],
    shift: a.shift.map((value, i) => lerp(value, b.shift[i], t)) as [number, number],
  };
}
