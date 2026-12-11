import type { Engine } from "@/lib/models";

const BLOCKS: Record<Engine, number[]> = { front: [46], middle: [138], rear: [184], both: [38, 170] };

/** A car seen from above, nose to the left, with its engine or motors marked in red. */
export function EngineMap({ engine }: { engine: Engine }) {
  return (
    <svg viewBox="0 0 240 104" className="engine-map" aria-hidden="true">
      <path d="M30 14 C12 20 6 36 6 52 C6 68 12 84 30 90 C70 96 170 98 208 92 C228 88 234 72 234 52 C234 32 228 16 208 12 C170 6 70 8 30 14 Z" />
      <path d="M84 24 C76 40 76 64 84 80 L108 74 C104 60 104 44 108 30 Z M180 28 C186 44 186 60 180 76 M108 30 H168 M108 74 H168" />
      {[
        [34, 4],
        [34, 88],
        [160, 2],
        [160, 90],
      ].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x} y={y} width="34" height="12" rx="4" className="engine-map-wheel" />
      ))}
      {BLOCKS[engine].map((x) => (
        <rect key={x} x={x} y={engine === "both" ? 38 : 34} width={engine === "both" ? 18 : 30} height={engine === "both" ? 28 : 36} rx="3" className="engine-map-block" />
      ))}
    </svg>
  );
}
