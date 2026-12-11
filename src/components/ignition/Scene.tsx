"use client";

import { memo, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor, useTexture } from "@react-three/drei";
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { Car } from "./Car";
import { LAMP_GAP, Tunnel } from "./Tunnel";
import { cameraAt, driveAmount, ramp, revealAmount, scanPosition, SCAN_EDGE, studioAmount, type Drive } from "@/lib/ignition";

type SceneProps = { drive: Drive; active: boolean; lite: boolean; onReady: () => void };

export default memo(function Scene({ drive, active, lite, onReady }: SceneProps) {
  const [slow, setSlow] = useState(false);
  const rich = !lite && !slow;

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={rich ? [1, 1.75] : [1, 1.25]}
      camera={{ fov: 32, near: 0.1, far: 80, position: [0, 0.8, 7] }}
      gl={{ antialias: !rich, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
        // Keeps the paint colours true. Filmic curves turn bright reds pink.
        gl.toneMapping = THREE.NeutralToneMapping;
      }}
      aria-hidden="true"
    >
      <color attach="background" args={["#040405"]} />
      <fog attach="fog" args={["#040405", 9, 30]} />
      <CameraRig drive={drive} />
      <Lights drive={drive} />
      <Suspense fallback={null}>
        <Numerals drive={drive} />
        <Car drive={drive} lite={lite} glow={lite ? 1.9 : 1} />
        <Floor drive={drive} reflective={rich} />
        <Studio drive={drive} live={rich} />
        <Shadow drive={drive} />
        <Ready onReady={onReady} />
        {/* Mounts after loading, so the loading hitch does not count as a slow device. */}
        <PerformanceMonitor onDecline={() => setSlow(true)} flipflops={1} />
      </Suspense>
      <Tunnel drive={drive} />
      <Capture drive={drive} />
      {rich && (
        <EffectComposer multisampling={4}>
          <N8AO halfRes aoRadius={0.5} distanceFalloff={0.6} intensity={2.2} />
          <Bloom mipmapBlur intensity={0.2} luminanceThreshold={1.6} luminanceSmoothing={0.4} />
          <Vignette offset={0.25} darkness={0.6} />
          <ToneMapping mode={ToneMappingMode.NEUTRAL} />
        </EffectComposer>
      )}
    </Canvas>
  );
});

/** Baked once, then turned together with the car. Memoised because every render bakes it again. */
const Shadow = memo(function Shadow({ drive }: { drive: Drive }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    group.current.rotation.y = drive.spin * studioAmount(drive.progress);
    // The baked shadow only fits a car in one piece.
    group.current.visible = !drive.apart || Object.values(drive.apart).every((amount) => amount < 0.05);
  });
  return (
    <group ref={group}>
      <ContactShadows frames={1} position-y={0.004} scale={9} far={0.9} blur={1.6} opacity={0.9} />
    </group>
  );
});

/** Lets a page ask for a picture of the car, cropped to 16:9. */
function Capture({ drive }: { drive: Drive }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    drive.capture = () => {
      if (!(camera instanceof THREE.PerspectiveCamera)) return "";
      const toneMapping = gl.toneMapping;
      gl.toneMapping = THREE.NeutralToneMapping;
      camera.clearViewOffset();
      gl.setRenderTarget(null);
      gl.render(scene, camera);
      const source = gl.domElement;
      const width = Math.min(source.width, (source.height * 16) / 9) * 0.8;
      const height = (width * 9) / 16;
      const picture = document.createElement("canvas");
      picture.width = 800;
      picture.height = 450;
      picture
        .getContext("2d")
        ?.drawImage(source, (source.width - width) / 2, (source.height - height) / 2, width, height, 0, 0, 800, 450);
      gl.toneMapping = toneMapping;
      return picture.toDataURL("image/jpeg", 0.82);
    };
    return () => {
      drive.capture = undefined;
    };
  }, [drive, gl, scene, camera]);
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

function CameraRig({ drive }: { drive: Drive }) {
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size, clock, scene }) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const pose = drive.pose ? { ...drive.pose, angle: (drive.pose.angle * Math.PI) / 180 } : cameraAt(drive.progress);
    const aspect = size.width / size.height;
    const portrait = aspect < 1;
    // Text takes up more of a short phone, so lift the car further.
    const short = Math.min(0.12, Math.max(0, (760 - size.height) / 1600));
    const sway = drive.reducedMotion ? 0 : Math.sin(clock.elapsedTime * 0.5) * 0.012;
    const angle = pose.angle + sway;
    // Narrow screens step back until the car fits: 4.5 m from the side, 2 m from the front.
    const span = Math.abs(Math.sin(angle)) * 4.5 + Math.abs(Math.cos(angle)) * 2.2;
    const fit = (span * 0.56) / (Math.tan((32 * Math.PI) / 360) * aspect);
    const radius = Math.min(Math.max(pose.radius, fit), 18);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.near = radius + 3;
      scene.fog.far = radius + 24;
    }
    const shake = drive.reducedMotion ? 0 : driveAmount(drive.progress) * drive.speed * 0.02;
    camera.position.set(
      Math.sin(angle) * radius + (Math.random() - 0.5) * shake,
      pose.height + (Math.random() - 0.5) * shake,
      Math.cos(angle) * radius,
    );
    camera.lookAt(look.set(pose.look[0], pose.look[1], pose.look[2]));
    camera.fov = 32 + driveAmount(drive.progress) * (6 + drive.speed * 14);
    const [x, y] = drive.pose ? pose.shift : portrait ? [0, -0.08 - short - studioAmount(drive.progress) * 0.1] : pose.shift;
    camera.setViewOffset(size.width, size.height, -x * size.width, -y * size.height, size.width, size.height);
  });
  return null;
}

/** Soft round glow used for the lamps. */
function useGlow() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const context = canvas.getContext("2d")!;
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.18, "rgba(255,255,255,0.45)");
    gradient.addColorStop(0.5, "rgba(255,255,255,0.08)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }, []);
}

const HEADLAMPS = [-0.62, 0.62];

function Lights({ drive }: { drive: Drive }) {
  const glow = useGlow();
  const { scene } = useThree();
  const glare = useRef<THREE.SpriteMaterial[]>([]);
  const beams = useRef<THREE.SpotLight[]>([]);
  const rear = useRef<THREE.PointLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const tunnel = useRef<THREE.HemisphereLight>(null);
  const pool = useRef<THREE.SpotLight>(null);
  const sweep = useRef<THREE.PointLight[]>([]);

  useFrame(({ camera }) => {
    const { progress, ignition } = drive;
    const reveal = revealAmount(progress);
    const xray = 1 - (scanPosition(progress) + SCAN_EDGE) / (2 * SCAN_EDGE);
    const studio = studioAmount(progress);
    const driving = driveAmount(progress);
    const lit = 1 - xray * 0.9;
    scene.environmentIntensity = (0.07 + ignition * 0.15 + reveal * 0.4 - driving * 0.34 + studio * 0.05) * lit;
    // The whole studio turns as you scroll, so the light travels along the body.
    scene.environmentRotation.y = progress * 5;
    if (key.current) key.current.intensity = reveal * (1 - driving) * 0.7 * lit;
    if (pool.current) pool.current.intensity = reveal * (1 - driving) * 260 * lit;
    if (tunnel.current) tunnel.current.intensity = driving * 0.7;

    // Two lamps sweep over the car. Each is dark when it jumps back to the front.
    const gap = LAMP_GAP - (drive.distance % LAMP_GAP);
    sweep.current.forEach((lamp, i) => {
      const z = gap - i * LAMP_GAP;
      lamp.position.z = z;
      lamp.intensity = driving * 70 * Math.max(0, 1 - Math.abs(z) / LAMP_GAP);
    });

    // Glare only when the lamps point at the camera.
    const facing = camera.position.z / camera.position.length();
    const on = ignition * (1 - xray);
    glare.current.forEach((m) => (m.opacity = on * (1 - studio) * Math.pow(Math.max(0, facing), 10) * 0.4));
    beams.current.forEach((beam) => {
      beam.intensity = on * (1 - studio) * 55;
      beam.target.updateMatrixWorld();
    });
    if (rear.current) rear.current.intensity = on * (1 - studio) * 0.5;
  });

  return (
    <>
      {HEADLAMPS.map((x, i) => (
        <group key={x}>
          <sprite position={[x, 0.61, 1.95]} scale={0.75}>
            <spriteMaterial
              ref={(m: THREE.SpriteMaterial | null) => {
                if (m) glare.current[i] = m;
              }}
              map={glow}
              color={[1.5, 1.4, 1.2]}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
              opacity={0}
            />
          </sprite>
          <spotLight
            ref={(light: THREE.SpotLight | null) => {
              if (light) beams.current[i] = light;
            }}
            position={[x, 0.61, 1.95]}
            target-position={[x, 0, 9]}
            angle={0.75}
            penumbra={1}
            color="#ffeed2"
            intensity={0}
            distance={16}
          />
        </group>
      ))}
      <pointLight ref={rear} position={[0, 0.6, -2.6]} color="#ff1a0c" intensity={0} distance={3} />
      <directionalLight ref={key} position={[3, 6, 2]} color="#fff6ea" intensity={0} />
      {/* A pool of light on the road, so the car stands on something. */}
      <spotLight ref={pool} position={[0, 8, 0]} angle={0.55} penumbra={1} color="#eef2ff" intensity={0} />
      {[0, 1].map((i) => (
        <pointLight
          key={i}
          ref={(light: THREE.PointLight | null) => {
            if (light) sweep.current[i] = light;
          }}
          position={[i ? 2 : -2, 4, 0]}
          color="#ffe6c8"
          intensity={0}
        />
      ))}
      <hemisphereLight ref={tunnel} args={["#ffe6c8", "#1a1714", 0]} />
    </>
  );
}

/** Giant 911 behind the car, lit when the engine starts. */
function Numerals({ drive }: { drive: Drive }) {
  const mesh = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.CanvasTexture>();

  useEffect(() => {
    let cancelled = false;
    let created: THREE.CanvasTexture | undefined;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";
    const font = `800 840px ${family}`;
    void document.fonts
      .load(font, "911")
      .catch(() => [])
      .then(() => {
        if (cancelled) return;
        const canvas = document.createElement("canvas");
        canvas.width = 2048;
        canvas.height = 800;
        const context = canvas.getContext("2d")!;
        context.font = font;
        context.fillStyle = "#fff";
        context.textAlign = "center";
        context.textBaseline = "alphabetic";
        const width = context.measureText("911").width;
        context.setTransform(1960 / width, 0, 0, 1, 1024, 700);
        context.fillText("911", 0, 0);
        created = new THREE.CanvasTexture(canvas);
        created.anisotropy = 8;
        setTexture(created);
      });
    return () => {
      cancelled = true;
      created?.dispose();
    };
  }, []);

  useFrame(({ camera, size }) => {
    if (!mesh.current || !(camera instanceof THREE.PerspectiveCamera)) return;
    // On narrow screens, shrink to fit and rise above the roof.
    const width = 2 * (camera.position.z + 2.6) * Math.tan((32 * Math.PI) / 360) * (size.width / size.height);
    const scale = Math.min(1, width / 6.6);
    mesh.current.scale.setScalar(scale);
    mesh.current.position.y = 1.25 + (1 - scale) * 1.1;
    const amount = drive.ignition * (1 - ramp(drive.progress, 0.08, 0.15));
    mesh.current.visible = amount > 0.005;
    (mesh.current.material as THREE.MeshBasicMaterial).opacity = amount;
  });

  if (!texture) return null;
  return (
    <mesh ref={mesh} position={[0, 1.25, -2.6]} visible={false}>
      <planeGeometry args={[6.1, 2.38]} />
      <meshBasicMaterial map={texture} color="#cfc2aa" transparent depthWrite={false} fog={false} />
    </mesh>
  );
}

const ROAD_TILE = 2.5;

function Floor({ drive, reflective }: { drive: Drive; reflective: boolean }) {
  const loaded = useTexture({
    map: "/textures/asphalt.webp",
    normalMap: "/textures/asphalt-normal.webp",
    roughnessMap: "/textures/asphalt-rough.webp",
  });
  const textures = useMemo(() => {
    const copies = { ...loaded };
    (Object.keys(copies) as (keyof typeof copies)[]).forEach((name) => {
      const texture = copies[name].clone();
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(80 / ROAD_TILE, 80 / ROAD_TILE);
      texture.anisotropy = 8;
      if (name === "map") texture.colorSpace = THREE.SRGBColorSpace;
      copies[name] = texture;
    });
    return copies;
  }, [loaded]);

  // The road runs under the car at the same pace as the tunnel and the wheels.
  useFrame(() => {
    const offset = (-drive.distance / ROAD_TILE) % 1;
    Object.values(textures).forEach((texture) => (texture.offset.y = offset));
  });

  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[80, 80]} />
      {reflective ? (
        <MeshReflectorMaterial
          {...textures}
          resolution={1024}
          blur={[260, 60]}
          mixBlur={1.2}
          mixStrength={1.6}
          mirror={0.35}
          color="#8c8c90"
          normalScale={new THREE.Vector2(0.8, 0.8)}
          metalness={0}
          roughness={1}
        />
      ) : (
        <meshStandardMaterial {...textures} color="#8c8c90" roughness={1} />
      )}
    </mesh>
  );
}

/** A photographed studio for the paint to reflect, plus ceiling lamps while in the tunnel. */
function Studio({ drive, live }: { drive: Drive; live: boolean }) {
  const lamps = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!lamps.current) return;
    lamps.current.visible = driveAmount(drive.progress) > 0.05;
    lamps.current.position.z = -(drive.distance % LAMP_GAP);
  });
  return (
    <Environment files="/textures/studio.hdr" resolution={256} frames={live ? Infinity : 1}>
      <group ref={lamps} visible={false}>
        {[-14, -7, 0, 7, 14].flatMap((z) =>
          [-2.5, 2.5].map((x) => (
            <Lightformer key={`${x}${z}`} color="#ffe6c8" intensity={5} rotation-x={Math.PI / 2} position={[x, 4.5, z]} scale={[0.5, 1.6, 1]} />
          )),
        )}
      </group>
    </Environment>
  );
}
