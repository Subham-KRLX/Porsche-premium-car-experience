"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { driveAmount, type Drive } from "@/lib/ignition";

const RADIUS = 5.2;
/** Metres between ceiling lamps. */
export const LAMP_GAP = 7;
const LAMPS = 12;
const LENGTH = LAMPS * LAMP_GAP;
/** Two rows of ceiling lamps, measured from the top of the arch. */
const LAMP_ANGLE = 0.52;

/** Repeats a position so that things leaving behind the car return in front of it. */
const wrap = (z: number) => ((((z + LENGTH / 2) % LENGTH) + LENGTH) % LENGTH) - LENGTH / 2;

/** Paints one lamp's worth of concrete wall: the lamp pools, the joint and the tiled base. */
function paintWall() {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#171614";
  context.fillRect(0, 0, width, height);

  // Fine concrete grain, then a few large soft stains.
  for (let i = 0; i < 9000; i++) {
    const shade = Math.random() > 0.5 ? 255 : 0;
    context.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * 0.06})`;
    context.fillRect(Math.random() * width, Math.random() * height, 1.5, 1.5);
  }
  for (let i = 0; i < 14; i++) {
    const x = Math.random() * width;
    const y = height * (0.25 + Math.random() * 0.5);
    const radius = 40 + Math.random() * 90;
    const stain = context.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, "rgba(0,0,0,0.22)");
    stain.addColorStop(1, "rgba(0,0,0,0)");
    context.fillStyle = stain;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  // Pale tiles along the bottom of both walls, with the grime road tunnels collect.
  for (const [x, direction] of [[0, 1], [width, -1]] as const) {
    const tiles = context.createLinearGradient(x, 0, x + direction * 210, 0);
    tiles.addColorStop(0, "rgba(150,146,138,0.05)");
    tiles.addColorStop(0.9, "rgba(150,146,138,0.26)");
    tiles.addColorStop(1, "rgba(150,146,138,0)");
    context.fillStyle = tiles;
    context.fillRect(direction > 0 ? 0 : width - 210, 0, 210, height);
  }
  context.fillStyle = "rgba(0,0,0,0.55)";
  context.fillRect(0, 0, width, 5);
  for (const x of [105, 205, width - 105, width - 205]) context.fillRect(x, 0, 2, height);

  context.globalCompositeOperation = "lighter";
  for (const side of [-1, 1]) {
    const x = width / 2 + (side * LAMP_ANGLE * width) / Math.PI;
    const pool = context.createRadialGradient(x, height / 2, 8, x, height / 2, 290);
    pool.addColorStop(0, "rgba(255,232,205,0.6)");
    pool.addColorStop(0.25, "rgba(255,222,188,0.24)");
    pool.addColorStop(1, "rgba(255,205,160,0)");
    context.fillStyle = pool;
    context.fillRect(0, 0, width, height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.y = LAMPS;
  texture.anisotropy = 8;
  return texture;
}

/** The night drive: a concrete road tunnel moving past a car that stays still. */
export function Tunnel({ drive }: { drive: Drive }) {
  const group = useRef<THREE.Group>(null);
  const lamps = useRef<THREE.InstancedMesh>(null);
  const lines = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const wall = useMemo(paintWall, []);
  const wallMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ map: wall, side: THREE.BackSide }),
    [wall],
  );
  const lampMaterial = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const lineMaterial = useMemo(() => new THREE.MeshBasicMaterial(), []);

  useFrame(() => {
    const amount = driveAmount(drive.progress);
    if (!group.current) return;
    group.current.visible = amount > 0.01;
    if (!group.current.visible || !lamps.current || !lines.current) return;

    wallMaterial.color.setScalar(amount);
    lampMaterial.color.setRGB(3.2 * amount, 2.8 * amount, 2.3 * amount);
    lineMaterial.color.setScalar(0.22 * amount);
    wall.offset.y = (drive.distance / LAMP_GAP + 0.5) % 1;

    const stretch = 1 + drive.speed * 2.2;
    for (let i = 0; i < LAMPS; i++) {
      const z = wrap(i * LAMP_GAP - drive.distance);
      [-1, 1].forEach((side, row) => {
        dummy.position.set(
          side * Math.sin(LAMP_ANGLE) * (RADIUS - 0.12),
          Math.cos(LAMP_ANGLE) * (RADIUS - 0.12),
          z,
        );
        dummy.rotation.set(0, 0, -side * LAMP_ANGLE);
        dummy.scale.set(1, 1, stretch);
        dummy.updateMatrix();
        lamps.current!.setMatrixAt(i * 2 + row, dummy.matrix);

        dummy.position.set(side * 2, 0.006, wrap(i * LAMP_GAP - drive.distance + 2));
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lines.current!.setMatrixAt(i * 2 + row, dummy.matrix);
      });
    }
    lamps.current.instanceMatrix.needsUpdate = true;
    lines.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={group} visible={false}>
      <mesh rotation-x={Math.PI / 2} material={wallMaterial} frustumCulled={false}>
        <cylinderGeometry args={[RADIUS, RADIUS, LENGTH, 64, 1, true, Math.PI / 2, Math.PI]} />
      </mesh>
      <instancedMesh ref={lamps} args={[undefined, lampMaterial, LAMPS * 2]} frustumCulled={false}>
        <boxGeometry args={[0.32, 0.05, 1.3]} />
      </instancedMesh>
      <instancedMesh ref={lines} args={[undefined, lineMaterial, LAMPS * 2]} frustumCulled={false}>
        <boxGeometry args={[0.1, 0.004, 2.4]} />
      </instancedMesh>
    </group>
  );
}
