"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Volume2, VolumeX } from "lucide-react";
import { Hero } from "@/components/Hero";
import { scrollToY } from "@/components/SmoothScroll";
import { EngineSound } from "@/lib/engine-sound";
import { clamp, GEARS, gearAt, MAX_RPM, PAINTS, roadSpeed, studioAmount, targetRpm, within, type Drive } from "@/lib/ignition";
import "./ignition.css";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

const HOLD_SECONDS = 0.9;
const DIAL_START = -120;
const DIAL_SWEEP = 240;

/** Falls back to the photo hero where 3D is unavailable. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supports3D() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export function Ignition() {
  const [support, setSupport] = useState<"checking" | "full" | "lite" | "none">("checking");
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [visible, setVisible] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [gear, setGear] = useState(0);
  const [paint, setPaint] = useState<string>(PAINTS[0].id);

  const section = useRef<HTMLElement>(null);
  const chapters = useRef<(HTMLElement | null)[]>([]);
  const needle = useRef<SVGGElement>(null);
  const holdRing = useRef<SVGCircleElement>(null);
  const holding = useRef(false);
  const dragging = useRef<number | null>(null);
  const sound = useRef<EngineSound | null>(null);
  const drive = useRef<Drive>({
    progress: 0,
    speed: 0,
    ignition: 0,
    started: false,
    rpm: 0,
    spin: 0,
    spinSpeed: 0,
    distance: 0,
    paint: PAINTS[0],
    reducedMotion: false,
  });

  useEffect(() => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    setSupport(!supports3D() ? "none" : touch ? "lite" : "full");
  }, []);

  // The photo hero is shorter, so the scroll animations below need new positions.
  useEffect(() => {
    if (support === "none") ScrollTrigger.refresh();
  }, [support]);

  const ignite = useCallback(() => {
    if (drive.current.started) return;
    drive.current.started = true;
    drive.current.rpm = 4600; // the flare as it catches
    holding.current = false;
    setStarted(true);
  }, []);

  const markReady = useCallback(() => setReady(true), []);

  /** Only a deliberate press turns the sound on. Scrolling past the key starts the car silently. */
  const beginHold = useCallback(() => {
    if (drive.current.started) return;
    sound.current ??= new EngineSound();
    sound.current.start();
    if (drive.current.reducedMotion) ignite();
    else holding.current = true;
  }, [ignite]);
  const endHold = useCallback(() => {
    holding.current = false;
  }, []);

  useEffect(() => {
    if (support === "none") return;
    const state = drive.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      state.reducedMotion = motion.matches;
    };
    syncMotion();
    motion.addEventListener("change", syncMotion);

    let held = 0;
    let last = performance.now();
    let lastScroll = window.scrollY;
    let frame = 0;
    let onScreen = true;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = Math.min(0.1, (now - last) / 1000);
      last = now;
      const element = section.current;
      if (!element || delta <= 0) return;

      const rect = element.getBoundingClientRect();
      const inView = rect.bottom > 0;
      if (inView !== onScreen) {
        onScreen = inView;
        setVisible(inView);
      }
      if (!inView) {
        lastScroll = window.scrollY;
        sound.current?.update(state.rpm, 0);
        return;
      }

      const target = clamp(-rect.top / Math.max(1, rect.height - window.innerHeight));
      state.progress += (target - state.progress) * (state.reducedMotion ? 1 : 1 - Math.exp(-delta * 7));
      const velocity = clamp(Math.abs(window.scrollY - lastScroll) / delta / 3500);
      lastScroll = window.scrollY;
      state.speed += (velocity - state.speed) * (1 - Math.exp(-delta * (velocity > state.speed ? 6 : 1.8)));
      if (target > 0.015) ignite();

      held = clamp(held + (holding.current ? delta / HOLD_SECONDS : -delta * 3));
      if (held >= 1) ignite();
      holdRing.current?.style.setProperty("stroke-dashoffset", String(1 - held));

      // While the key is held the lamps stutter; once it catches they come up fully.
      const wanted = state.started ? 1 : held * (0.15 + Math.random() * 0.3);
      state.ignition += (wanted - state.ignition) * (1 - Math.exp(-delta * (state.started ? 3.2 : 18)));

      const rpm = state.started ? targetRpm(state) : held * 320;
      state.rpm += (rpm - state.rpm) * (1 - Math.exp(-delta * (rpm > state.rpm ? 5 : 1.6)));
      needle.current?.setAttribute("transform", `rotate(${DIAL_START + (state.rpm / MAX_RPM) * DIAL_SWEEP} 60 60)`);
      const leaving = clamp(rect.bottom / window.innerHeight);
      sound.current?.update(state.rpm, document.hidden ? 0 : leaving);

      state.distance += roadSpeed(state) * Math.min(delta, 0.05);

      if (dragging.current === null) {
        const idle = state.reducedMotion ? 0 : 0.12 * studioAmount(state.progress);
        state.spinSpeed += (idle - state.spinSpeed) * (1 - Math.exp(-delta * 2));
        state.spin += state.spinSpeed * delta;
      }

      GEARS.forEach(({ from, to }, i) => {
        const chapter = chapters.current[i];
        if (!chapter) return;
        const opacity = within(state.progress, from, to);
        chapter.style.opacity = String(opacity);
        chapter.style.visibility = opacity < 0.02 ? "hidden" : "visible";
        chapter.style.setProperty("--rise", `${(1 - opacity) * 24}px`);
      });
      setGear(gearAt(state.progress));
      element.classList.toggle("is-studio", studioAmount(state.progress) > 0.5);
    };
    frame = requestAnimationFrame(tick);

    const hush = () => {
      if (document.hidden) sound.current?.update(0, 0);
    };
    document.addEventListener("visibilitychange", hush);
    window.addEventListener("blur", endHold);
    return () => {
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", hush);
      window.removeEventListener("blur", endHold);
    };
  }, [support, ignite, endHold]);

  useEffect(
    () => () => {
      sound.current?.dispose();
      sound.current = null;
    },
    [],
  );

  const shiftTo = (stop: number) => {
    const element = section.current;
    if (!element) return;
    const top = element.offsetTop + stop * (element.offsetHeight - window.innerHeight);
    scrollToY(top, drive.current.reducedMotion);
  };

  const toggleSound = () => {
    if (!sound.current) {
      sound.current = new EngineSound();
      sound.current.start();
      sound.current.setMuted(false);
      setMuted(false);
      setSoundOn(true);
      return;
    }
    sound.current.setMuted(!muted);
    setMuted(!muted);
  };
  const audible = soundOn && !muted;

  if (support === "none") return <Hero />;

  return (
    <section
      ref={section}
      className={`ignition ${started ? "is-started" : ""} ${ready ? "is-ready" : ""}`}
      aria-label="Ignition: a 911 at night"
    >
      <div
        className="ignition-stage"
        onPointerDown={(event) => {
          if (studioAmount(drive.current.progress) < 0.5 || (event.target as Element).closest("button, a, label, input")) return;
          dragging.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (dragging.current === null) return;
          const moved = (event.clientX - dragging.current) * 0.008;
          dragging.current = event.clientX;
          drive.current.spin += moved;
          drive.current.spinSpeed = moved * 40;
        }}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
      >
        <div className="ignition-canvas">
          {support !== "checking" && (
            <SceneBoundary onError={() => setSupport("none")}>
              <Scene drive={drive.current} active={visible} lite={support === "lite"} onReady={markReady} />
            </SceneBoundary>
          )}
        </div>
        <div className="ignition-shade" aria-hidden="true" />

        <div className="ignition-chapter is-start" ref={(el) => { chapters.current[0] = el; }}>
          <h1 className="sr-only">Porsche 911: start the engine</h1>
          {!started ? (
            <div className="ignition-key">
              <button
                type="button"
                className="ignition-hold"
                disabled={!ready}
                onPointerDown={() => { beginHold(); setSoundOn(true); }}
                onPointerUp={endHold}
                onPointerLeave={endHold}
                onPointerCancel={endHold}
                onBlur={endHold}
                onContextMenu={(event) => event.preventDefault()}
                onKeyDown={(event) => {
                  if (event.key !== " " && event.key !== "Enter") return;
                  event.preventDefault();
                  if (!event.repeat) { beginHold(); setSoundOn(true); }
                }}
                onKeyUp={endHold}
                onClick={(event) => {
                  // Screen readers send a plain click, which cannot be held.
                  if (event.detail === 0) { beginHold(); setSoundOn(true); ignite(); }
                }}
              >
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="56" className="ignition-hold-track" />
                  <circle ref={holdRing} cx="60" cy="60" r="56" pathLength={1} className="ignition-hold-ring" />
                </svg>
                <span>{ready ? <>Hold<br />to start</> : <>Warming<br />up</>}</span>
              </button>
              <p>The key is on the left.<br />On a 911, it always has been.</p>
            </div>
          ) : (
            <p className="ignition-go">Scroll to drive</p>
          )}
        </div>

        <div className="ignition-chapter is-left" ref={(el) => { chapters.current[1] = el; }}>
          <h2>One line,<br />nose to tail.</h2>
          <p>Drawn in the early sixties by Ferdinand Alexander Porsche. Every 911 since has kept that roofline.</p>
        </div>

        <div className="ignition-chapter is-right" ref={(el) => { chapters.current[2] = el; }}>
          <h2>Six cylinders,<br />lying flat.</h2>
          <p>Three on each side, hung behind the rear axle. Low weight, pressed over the rear wheels.</p>
        </div>

        <div className="ignition-chapter is-drive" ref={(el) => { chapters.current[3] = el; }}>
          <h2>Scroll<br />faster.</h2>
        </div>

        <div className="ignition-chapter is-left" ref={(el) => { chapters.current[4] = el; }}>
          <h2>Make it<br />yours.</h2>
          <fieldset className="ignition-paints">
            <legend>{PAINTS.find((item) => item.id === paint)?.name}</legend>
            {PAINTS.map((item) => (
              <label key={item.id} title={item.name}>
                <input
                  type="radio"
                  name="ignition-paint"
                  value={item.id}
                  checked={paint === item.id}
                  onChange={() => {
                    setPaint(item.id);
                    drive.current.paint = item;
                  }}
                />
                <span style={{ background: item.color }} />
                <span className="sr-only">{item.name}</span>
              </label>
            ))}
          </fieldset>
          <p className="ignition-hint">Drag the car to turn it.</p>
          <Link href="/studio" className="ignition-cta">
            Configure in 911 Studio <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>

        <div className="ignition-dash">
          <button type="button" className="ignition-sound" onClick={toggleSound} aria-pressed={audible} aria-label="Engine sound">
            {audible ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <Shifter gear={gear} onShift={shiftTo} />
          <Tachometer needle={needle} />
        </div>
      </div>
    </section>
  );
}

/** An H-pattern gear shifter that moves between chapters. */
function Shifter({ gear, onShift }: { gear: number; onShift: (stop: number) => void }) {
  return (
    <nav className="ignition-shifter" aria-label="Chapters">
      <svg viewBox="0 0 96 96" aria-hidden="true">
        <path d="M16 16V80 M80 16V80 M16 48H80" />
      </svg>
      {GEARS.map((item, i) => (
        <button
          key={item.id}
          type="button"
          data-gear={item.id}
          aria-label={`${item.id === "N" ? "Neutral" : `Gear ${item.id}`}: ${item.label}`}
          aria-current={gear === i ? "step" : undefined}
          onClick={() => onShift(item.stop)}
        >
          {item.id}
        </button>
      ))}
    </nav>
  );
}

function Tachometer({ needle }: { needle: React.RefObject<SVGGElement | null> }) {
  const point = (rpm: number, radius: number) => {
    const angle = ((DIAL_START + (rpm / MAX_RPM) * DIAL_SWEEP - 90) * Math.PI) / 180;
    return [60 + Math.cos(angle) * radius, 60 + Math.sin(angle) * radius].map((n) => n.toFixed(2));
  };
  const [x1, y1] = point(6800, 52);
  const [x2, y2] = point(MAX_RPM, 52);
  return (
    <svg className="ignition-tach" viewBox="0 0 120 120" aria-hidden="true">
      <path d={`M${x1} ${y1} A52 52 0 0 1 ${x2} ${y2}`} className="ignition-redline" />
      {Array.from({ length: 17 }, (_, i) => {
        const rpm = i * 500;
        const major = i % 2 === 0;
        const [ax, ay] = point(rpm, 54);
        const [bx, by] = point(rpm, major ? 46 : 50);
        const [tx, ty] = point(rpm, 37);
        return (
          <g key={rpm}>
            <line x1={ax} y1={ay} x2={bx} y2={by} />
            {major && <text x={tx} y={ty}>{i / 2}</text>}
          </g>
        );
      })}
      <text x="60" y="88" className="ignition-tach-unit">x1000 rpm</text>
      <g ref={needle} transform={`rotate(${DIAL_START} 60 60)`}>
        <path d="M60 66 V13" className="ignition-needle" />
      </g>
      <circle cx="60" cy="60" r="5" className="ignition-cap" />
    </svg>
  );
}
