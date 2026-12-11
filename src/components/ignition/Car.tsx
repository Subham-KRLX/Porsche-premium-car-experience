"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { APART, driveAmount, PAINTS, ramp, scanPosition, SCAN_EDGE, studioAmount, type Drive, type Piece } from "@/lib/ignition";

const MODEL = "/models/930-turbo.glb";
const LITE_MODEL = "/models/930-turbo-lite.glb";
const DRACO = "/draco/";
/** Brings the model to its real length of 4.29 m, centred on the road. */
const SCALE = 0.879;
const CENTRE_Z = -0.182;
const GROUND = -0.084;
const WHEEL_RADIUS = 0.314;

const xrayVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vZ;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vec4 view = viewMatrix * world;
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-view.xyz);
    vZ = world.z;
    gl_Position = projectionMatrix * view;
  }
`;

const xrayFragment = /* glsl */ `
  uniform float uCut;
  uniform float uGain;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vZ;
  void main() {
    if (vZ < uCut) discard;
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.4);
    float edge = smoothstep(0.14, 0.0, vZ - uCut);
    vec3 color = vec3(0.62, 0.78, 1.0) * rim * 0.27 + vec3(1.0, 0.06, 0.05) * edge * 0.5;
    gl_FragColor = vec4(color * uGain, 1.0);
  }
`;

type Parts = {
  solid: THREE.Group;
  xray: THREE.Group;
  wheels: THREE.Object3D[];
  paint: THREE.MeshPhysicalMaterial;
  lamps: THREE.MeshStandardMaterial[];
  tail: THREE.MeshStandardMaterial[];
  clip: THREE.Plane;
  cut: { value: number };
  rim: THREE.MeshStandardMaterial;
  rimMap: THREE.Texture | null;
  pieces: LoosePiece[];
};

/** Something that can be moved off the car, and which way it goes, in its parent's own space. */
type LoosePiece = { piece: Piece; object: THREE.Object3D; home: THREE.Vector3; away: THREE.Vector3; up: THREE.Vector3 };

const SHELL_MESHES = ["Object_30", "Object_103", "Object_105", "Object_113"];

/** Sorts the car's parts into groups that can be lifted away. */
function looseParts(solid: THREE.Group, wheels: Set<THREE.Object3D>): LoosePiece[] {
  solid.updateMatrixWorld(true);
  const loose: LoosePiece[] = [];
  const add = (piece: Piece, object: THREE.Object3D, direction: THREE.Vector3) => {
    const toLocal = new THREE.Matrix3().setFromMatrix4(object.parent!.matrixWorld).invert();
    loose.push({
      piece,
      object,
      home: object.position.clone(),
      away: direction.clone().divideScalar(SCALE).applyMatrix3(toLocal),
      up: new THREE.Vector3(0, 1 / SCALE, 0).applyMatrix3(toLocal),
    });
  };
  const centre = (object: THREE.Object3D) => new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());

  wheels.forEach((wheel) => add("wheels", wheel, new THREE.Vector3(Math.sign(centre(wheel).x) * APART.wheels, 0, 0)));
  solid.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !object.parent || wheels.has(object.parent)) return;
    const name = (object.material as THREE.Material).name;
    const { z } = centre(object);
    if (name === "glass") add("glass", object, new THREE.Vector3(0, APART.glass, 0));
    else if (SHELL_MESHES.includes(object.name)) add("shell", object, new THREE.Vector3(0, APART.shell, 0));
    else if (Math.abs(z) > 1.4) add("trim", object, new THREE.Vector3(0, 0, Math.sign(z) * APART.trim));
  });
  return loose;
}

// The model uses one material for every lamp, so the lenses are told apart by mesh.
const HEADLAMP_MESH = "Object_130";
const TAIL_LAMP_MESH = "Object_132";
/** An antenna too thin to draw cleanly, and some stickers. */
const HIDDEN_MESHES = ["Object_49", "Object_18", "Object_136", "Object_138", "Object_14"];

function buildParts(source: THREE.Group, brightness: number): Parts {
  const solid = source.clone(true);
  const clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), SCAN_EDGE);
  const cut = { value: SCAN_EDGE };
  const gain = { value: brightness };
  let paint = new THREE.MeshPhysicalMaterial();
  const lamps: THREE.MeshStandardMaterial[] = [];
  const tail: THREE.MeshStandardMaterial[] = [];
  const materials = new Map<string, THREE.Material>();
  const wheels = new Set<THREE.Object3D>();
  let rim = new THREE.MeshStandardMaterial();
  let rimMap: THREE.Texture | null = null;

  solid.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    if (HIDDEN_MESHES.includes(object.name)) object.visible = false;
    const original = object.material as THREE.MeshStandardMaterial;
    const isHeadlamp = object.name === HEADLAMP_MESH;
    const isTailLamp = object.name === TAIL_LAMP_MESH;
    const key = isHeadlamp || isTailLamp ? object.name : original.name;

    let material = materials.get(key);
    if (!material) {
      const copy = original.clone();
      copy.clippingPlanes = [clip];
      if (copy instanceof THREE.MeshPhysicalMaterial) {
        copy.transmission = 0; // Draws the whole scene twice, for a lens nobody looks through.
        if (copy.name === "paint") {
          paint = copy;
          copy.color.set(PAINTS[0].color);
          copy.metalness = PAINTS[0].metal;
        }
      }
      if (copy.name === "glass") {
        // Dark and only lightly reflective: fully reflective windows turn white under the lamps.
        copy.metalnessMap = copy.roughnessMap = null;
        copy.metalness = 0;
        copy.roughness = 0.25;
      }
      if (copy.name === "930_rim") {
        copy.color.setScalar(2.4);
        rim = copy;
        rimMap = copy.map;
      }
      if (isHeadlamp || isTailLamp) {
        copy.emissive.set(isHeadlamp ? "#fff0d2" : "#ff2a1a");
        copy.emissiveMap = copy.map;
        copy.emissiveIntensity = 0;
        (isHeadlamp ? lamps : tail).push(copy);
      }
      materials.set(key, copy);
      material = copy;
    }
    object.material = material;
    if (original.name === "930_rim" && object.parent) wheels.add(object.parent);
  });

  // The artist parked the car with its front wheels turned. Point all four straight ahead.
  wheels.forEach((wheel) => wheel.rotation.set(0, 0, 0));

  const pieces = looseParts(solid, wheels);

  const xrayMaterial = new THREE.ShaderMaterial({
    vertexShader: xrayVertex,
    fragmentShader: xrayFragment,
    uniforms: { uCut: cut, uGain: gain },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const xray = solid.clone(true);
  xray.traverse((object) => {
    if (object instanceof THREE.Mesh) object.material = xrayMaterial;
  });
  return { solid, xray, wheels: [...wheels], paint, lamps, tail, clip, cut, rim, rimMap, pieces };
}

/** `glow` makes up for the missing bloom on simpler devices. */
export function Car({ drive, lite, glow }: { drive: Drive; lite: boolean; glow: number }) {
  const { scene } = useGLTF(lite ? LITE_MODEL : MODEL, DRACO);
  const parts = useMemo(() => buildParts(scene, glow), [scene, glow]);
  const car = useRef<THREE.Group>(null);
  const frame = useRef<THREE.Group>(null);
  const lastDistance = useRef(0);
  const colour = useMemo(() => new THREE.Color(), []);

  useEffect(
    () => () => {
      for (const group of [parts.solid, parts.xray]) {
        group.traverse((object) => {
          if (object instanceof THREE.Mesh) (object.material as THREE.Material).dispose();
        });
      }
    },
    [parts],
  );

  useFrame((state, delta) => {
    const { progress, ignition, started, reducedMotion } = drive;
    const time = state.clock.elapsedTime;
    const driving = driveAmount(progress);

    parts.paint.color.lerp(colour.set(drive.paint.color), 1 - Math.exp(-delta * 5));
    parts.paint.metalness = THREE.MathUtils.damp(parts.paint.metalness, drive.paint.metal, 5, delta);
    parts.lamps.forEach((lamp) => (lamp.emissiveIntensity = ignition * 2));
    parts.tail.forEach((lamp) => (lamp.emissiveIntensity = ignition * 8));

    const scan = scanPosition(progress);
    const scanning = scan < SCAN_EDGE - 0.01;
    parts.clip.constant = scan;
    parts.cut.value = scan;
    parts.xray.visible = scanning;
    parts.solid.visible = scan > -SCAN_EDGE + 0.01;
    if (frame.current) {
      frame.current.visible = scanning && parts.solid.visible;
      frame.current.position.z = scan;
    }

    if (drive.rims) {
      const map = drive.rims.textured ? parts.rimMap : null;
      if (parts.rim.map !== map) {
        parts.rim.map = map;
        parts.rim.needsUpdate = true;
      }
      if (map) parts.rim.color.setScalar(2.4);
      else parts.rim.color.set(drive.rims.color);
    }
    const drop = (drive.drop ?? 0) * 0.045;
    if (drive.apart || drive.drop !== undefined) {
      parts.pieces.forEach(({ piece, object, home, away, up }) => {
        object.position.copy(home).addScaledVector(away, drive.apart?.[piece] ?? 0);
        if (piece === "wheels") object.position.addScaledVector(up, drop);
      });
    }

    const roll = (drive.distance - lastDistance.current) / WHEEL_RADIUS;
    lastDistance.current = drive.distance;
    parts.wheels.forEach((wheel) => (wheel.rotation.x = (wheel.rotation.x + roll) % (Math.PI * 2)));
    if (car.current) {
      const idle = started && !reducedMotion ? Math.sin(time * 46) * 0.0011 : 0;
      car.current.position.y = GROUND - drop + idle + driving * Math.sin(time * 9) * 0.004;
      car.current.rotation.x = -driving * drive.speed * 0.014;
      car.current.rotation.y = drive.spin * studioAmount(progress);
    }
  });

  return (
    <>
      <group ref={car} position-y={GROUND}>
        <group position-z={CENTRE_Z} scale={SCALE}>
          <primitive object={parts.solid} />
          <primitive object={parts.xray} />
        </group>
      </group>
      <Bulbs drive={drive} />
      <ScanFrame ref={frame} />
      <FlatSix drive={drive} glow={glow} />
    </>
  );
}

const bulbVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const bulbFragment = /* glsl */ `
  uniform float uLit;
  varying vec2 vUv;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float flutes = 0.85 + 0.15 * sin(vUv.x * 90.0); // The ridged glass of an old headlamp.
    float light = smoothstep(1.0, 0.75, d) * 0.45 * flutes + exp(-d * d * 9.0) * 2.2;
    gl_FragColor = vec4(vec3(1.0, 0.91, 0.74) * light * uLit, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The lit part of each headlamp, just behind its glass. */
function Bulbs({ drive }: { drive: Drive }) {
  const group = useRef<THREE.Group>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: bulbVertex,
        fragmentShader: bulbFragment,
        uniforms: { uLit: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );
  useFrame(() => {
    const open = (scanPosition(drive.progress) + SCAN_EDGE) / (2 * SCAN_EDGE);
    const amount = drive.ignition * (open > 0.99 ? 1 : 0);
    if (group.current) {
      group.current.visible = amount > 0.02;
      group.current.rotation.y = drive.spin * studioAmount(drive.progress);
      group.current.position.y = -(drive.drop ?? 0) * 0.045;
      if (drive.apart) group.current.visible = Object.values(drive.apart).every((apart) => apart < 0.02) && amount > 0.02;
    }
    material.uniforms.uLit.value = amount;
  });
  return (
    <group ref={group} visible={false}>
      {[-0.632, 0.632].map((x) => (
        <mesh key={x} position={[x, 0.615, 1.86]} rotation-x={-0.35} material={material}>
          <circleGeometry args={[0.1, 32]} />
        </mesh>
      ))}
    </group>
  );
}

/** The glowing rectangle that marks where the scan is cutting the car. */
function ScanFrame(props: ThreeElements["group"]) {
  const bars: [number, number, number, number][] = [
    [0, 1.5, 2.7, 0.006],
    [0, 0.02, 2.7, 0.006],
    [-1.35, 0.76, 0.006, 1.48],
    [1.35, 0.76, 0.006, 1.48],
  ];
  return (
    <group {...props} visible={false}>
      {bars.map(([x, y, width, height]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0]}>
          <boxGeometry args={[width, height, 0.012]} />
          <meshBasicMaterial color={[1.6, 0.06, 0.06]} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

// Cylinders in firing order 1-6-2-4-3-5. Bank 1-3 on one side of the crankshaft, 4-6 on the other.
const CYLINDERS = [
  { side: 1, row: 0, fires: 0 },
  { side: 1, row: 1, fires: 2 },
  { side: 1, row: 2, fires: 4 },
  { side: -1, row: 0, fires: 3 },
  { side: -1, row: 1, fires: 5 },
  { side: -1, row: 2, fires: 1 },
];

const engineFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uShown;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 1.5);
    gl_FragColor = vec4(uColor * (0.05 + rim * 0.6) * uShown, 1.0);
  }
`;

const engineMaterial = (color: string) =>
  new THREE.ShaderMaterial({
    vertexShader: xrayVertex,
    fragmentShader: engineFragment,
    uniforms: { uColor: { value: new THREE.Color(color) }, uShown: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

const FINS = [0.17, 0.205, 0.24, 0.275, 0.31, 0.345];

/** A simplified flat-six, only visible during the X-ray or with the body off. */
function FlatSix({ drive, glow }: { drive: Drive; glow: number }) {
  const group = useRef<THREE.Group>(null);
  const pistons = useRef<(THREE.Mesh | null)[]>([]);
  const metal = useMemo(() => engineMaterial("#d8c4b0"), []);
  const pistonMetal = useMemo(() => CYLINDERS.map(() => engineMaterial("#ff2d14")), []);
  const phase = useRef(0);

  useFrame((_, delta) => {
    if (!group.current) return;
    const scanned = ramp(drive.progress, 0.39, 0.43) * (1 - ramp(drive.progress, 0.53, 0.56));
    const shown = glow * Math.max(scanned, ramp(drive.apart?.shell ?? 0, 0.5, 1));
    group.current.visible = shown > 0.01;
    if (!group.current.visible) return;
    if (!drive.reducedMotion) phase.current += Math.min(delta, 0.05) * (5 + drive.speed * 22);
    metal.uniforms.uShown.value = shown * 0.42;
    CYLINDERS.forEach(({ side, fires }, i) => {
      const stroke = phase.current - (fires / 6) * Math.PI * 4;
      const piston = pistons.current[i];
      if (piston) piston.position.x = side * (0.26 + Math.cos(stroke) * 0.05);
      // One spark per two turns of the crank.
      const spark = Math.pow(Math.max(0, Math.cos(stroke / 2)), 8);
      pistonMetal[i].uniforms.uShown.value = shown * (1 + spark * 3.5);
    });
  });

  return (
    <group ref={group} position={[0, 0.42, -1.45]} visible={false}>
      <mesh material={metal}>
        <boxGeometry args={[0.2, 0.2, 0.58]} />
      </mesh>
      <mesh material={metal} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.03, 0.03, 0.7, 20]} />
      </mesh>
      <mesh material={metal} rotation-x={Math.PI / 2} position-z={-0.36}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 40]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} material={metal} position={[side * 0.42, 0, 0]}>
          <boxGeometry args={[0.05, 0.17, 0.52]} />
        </mesh>
      ))}
      {CYLINDERS.map(({ side, row }, i) => (
        <group key={i} position-z={(row - 1) * 0.175}>
          {FINS.map((x) => (
            <mesh key={x} material={metal} position-x={side * x} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.082, 0.082, 0.006, 32]} />
            </mesh>
          ))}
          <mesh
            ref={(mesh) => {
              pistons.current[i] = mesh;
            }}
            rotation-z={Math.PI / 2}
            material={pistonMetal[i]}
          >
            <cylinderGeometry args={[0.062, 0.062, 0.075, 32]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
