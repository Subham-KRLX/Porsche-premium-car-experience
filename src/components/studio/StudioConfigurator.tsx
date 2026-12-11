"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { ParkedCar } from "@/components/ignition/ParkedCar";
import { clamp, parkedDrive, PAINTS as HOME_PAINTS } from "@/lib/ignition";
import {
  DEFAULT_CONFIG,
  HEIGHTS,
  PAINTS,
  WHEELS,
  isConfiguration,
  readGarage,
  saveBuild,
  selections,
  storageMessage,
  type Configuration,
} from "@/lib/studio";

const VIEWS = [
  { id: "front", name: "Front", angle: 42, height: 1.25 },
  { id: "side", name: "Side", angle: 90, height: 0.9 },
  { id: "rear", name: "Rear", angle: 218, height: 1.35 },
] as const;

const DEFAULT_NAME = "My 911 Turbo";

export function StudioConfigurator() {
  const [config, setConfig] = useState<Configuration>({ ...DEFAULT_CONFIG });
  const [view, setView] = useState<string>("front");
  const [name, setName] = useState(DEFAULT_NAME);
  const [buildId, setBuildId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const dragging = useRef<number | null>(null);
  /** Where the camera is heading. The car itself never moves. */
  const aim = useRef<{ angle: number; height: number }>({ ...VIEWS[0] });
  const [drive] = useState(() => {
    const parked = parkedDrive(HOME_PAINTS[0], { angle: 70, radius: 7.8, height: 1.6, look: [0, 0.5, 0], shift: [0, 0] });
    parked.drop = 0;
    return parked;
  });

  const selected = selections(config);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const id = query.get("build");
    if (id) {
      try {
        const build = readGarage(window.localStorage).find((item) => item.id === id);
        if (build) {
          setConfig(build.config);
          setName(build.name);
          setBuildId(build.id);
        } else setMessage("That saved car was not found on this device. You can build a new one.");
      } catch (error) {
        setMessage(storageMessage(error));
      }
    } else {
      const wanted = { ...DEFAULT_CONFIG, paint: query.get("paint") };
      if (isConfiguration(wanted)) setConfig(wanted);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    const { paint, wheels } = selections(config);
    drive.paint = paint;
    drive.rims = { ...wheels, detail: "" };
  }, [config, drive]);

  // Glides the camera and the ride height to wherever they were last asked to be.
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 900px)");
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const ease = motion.matches ? 1 : 1 - Math.exp(-Math.min(0.1, (now - last) / 1000) * 5);
      last = now;
      drive.reducedMotion = motion.matches;
      const pose = drive.pose!;
      drive.pose = {
        ...pose,
        angle: pose.angle + (aim.current.angle - pose.angle) * ease,
        height: pose.height + (aim.current.height - pose.height) * ease,
        shift: wide.matches ? [0.16, -0.03] : [0, 0],
      };
      const drop = config.height === "lowered" ? 1 : 0;
      drive.drop = drive.drop! + (drop - drive.drop!) * ease;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [drive, config.height]);

  function look(next: (typeof VIEWS)[number]) {
    // Turns the short way round, even after the car has been spun a few times.
    const turn = ((((next.angle - aim.current.angle) % 360) + 540) % 360) - 180;
    aim.current = { angle: aim.current.angle + turn, height: next.height };
    setView(next.id);
  }

  function choose<K extends keyof Configuration>(key: K, value: Configuration[K]) {
    setConfig((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setMessage("");
  }

  function save() {
    if (!name.trim()) {
      setMessage("Give your car a name before saving.");
      nameInput.current?.focus();
      return;
    }
    try {
      const id = buildId ?? crypto.randomUUID();
      saveBuild(window.localStorage, {
        id,
        name,
        config,
        updatedAt: new Date().toISOString(),
        picture: drive.capture?.() || undefined,
      });
      setBuildId(id);
      setSaved(true);
      setMessage("Saved to your garage on this device.");
      window.history.replaceState(null, "", `/studio?build=${encodeURIComponent(id)}`);
    } catch (error) {
      setSaved(false);
      setMessage(storageMessage(error));
    }
  }

  function reset() {
    if (!window.confirm("Start again? Unsaved changes will be lost. Saved cars stay in your garage.")) return;
    setConfig({ ...DEFAULT_CONFIG });
    setName(DEFAULT_NAME);
    setBuildId(null);
    setSaved(false);
    setMessage("");
    look(VIEWS[0]);
    window.history.replaceState(null, "", "/studio");
  }

  return (
    <main className="studio">
      <div
        className="studio-stage"
        onPointerDown={(event) => {
          dragging.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (dragging.current === null) return;
          aim.current.angle -= (event.clientX - dragging.current) * 0.4;
          aim.current.height = clamp(aim.current.height, 0.9, 1.6);
          dragging.current = event.clientX;
          setView("");
        }}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
      >
        <ParkedCar
          drive={drive}
          label={`911 Turbo in ${selected.paint.name}, ${selected.wheels.name.toLowerCase()} wheels, ${selected.height.name.toLowerCase()} ride height`}
        />
      </div>

      <div className="studio-views" role="group" aria-label="View">
        {VIEWS.map((item) => (
          <button type="button" key={item.id} aria-pressed={view === item.id} onClick={() => look(item)}>
            {item.name}
          </button>
        ))}
        <button type="button" onClick={reset} aria-label="Start again" title="Start again">
          <RotateCcw size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="studio-panel">
        <h1 className="display">911 Turbo</h1>

        <fieldset className="paints">
          <legend>
            Paint <span>{selected.paint.name}</span>
          </legend>
          {PAINTS.map((paint) => (
            <label key={paint.id} title={paint.name}>
              <input type="radio" name="paint" checked={config.paint === paint.id} onChange={() => choose("paint", paint.id)} />
              <span style={{ background: paint.color }} />
              <span className="sr-only">{paint.name}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="choices">
          <legend>Wheels</legend>
          {WHEELS.map((wheel) => (
            <label key={wheel.id}>
              <input type="radio" name="wheels" checked={config.wheels === wheel.id} onChange={() => choose("wheels", wheel.id)} />
              <span>{wheel.name}</span>
            </label>
          ))}
        </fieldset>

        <fieldset className="choices">
          <legend>Ride height</legend>
          {HEIGHTS.map((height) => (
            <label key={height.id}>
              <input type="radio" name="height" checked={config.height === height.id} onChange={() => choose("height", height.id)} />
              <span>{height.name}</span>
            </label>
          ))}
        </fieldset>

        <form
          className="studio-save"
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <label htmlFor="studio-name">Name</label>
          <input
            ref={nameInput}
            id="studio-name"
            className="field"
            value={name}
            maxLength={48}
            onChange={(event) => {
              setName(event.target.value);
              setSaved(false);
            }}
          />
          <button type="submit" className="button" disabled={!ready}>
            {saved && <Check size={18} aria-hidden="true" />}
            {saved ? "Saved" : buildId ? "Update in garage" : "Save to garage"}
          </button>
          <Link href="/studio/garage" className="text-link">
            Open garage <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </form>
        <p className="studio-message" role="status">
          {message}
        </p>
      </div>
    </main>
  );
}
