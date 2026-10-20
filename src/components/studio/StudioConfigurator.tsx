"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  CircleDot,
  CircleDashed,
  RotateCcw,
  Save,
  Warehouse,
} from "lucide-react";
import { StudioPreview, type StudioView } from "./StudioPreview";
import {
  BASE_PRICE,
  DEFAULT_CONFIG,
  PAINTS,
  TRIMS,
  WHEELS,
  money,
  readGarage,
  saveBuild,
  selections,
  storageMessage,
  totalPrice,
  type Configuration,
} from "@/lib/studio";

const steps = ["Paint", "Wheels", "Interior", "Summary"] as const;

export function StudioConfigurator() {
  const [config, setConfig] = useState<Configuration>({ ...DEFAULT_CONFIG });
  const [step, setStep] = useState(0);
  const [view, setView] = useState<StudioView>("front");
  const [name, setName] = useState("My 911 Carrera GTS");
  const [buildId, setBuildId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const [ready, setReady] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const selected = selections(config);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("build");
    if (id) {
      try {
        const build = readGarage(window.localStorage).find(
          (item) => item.id === id,
        );
        if (build) {
          setConfig(build.config);
          setName(build.name);
          setBuildId(build.id);
        } else
          setMessage(
            "That saved build was not found on this device. You can create a new one.",
          );
      } catch (error) {
        setMessage(storageMessage(error));
      }
    }
    setReady(true);
  }, []);

  function choose<K extends keyof Configuration>(
    key: K,
    value: Configuration[K],
  ) {
    setConfig((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setMessage("");
  }

  function save() {
    if (!name.trim()) {
      setMessage("Give your build a name before saving.");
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
      });
      setBuildId(id);
      setSaved(true);
      setMessage("Build saved to My Garage on this device.");
      window.history.replaceState(
        null,
        "",
        `/studio?build=${encodeURIComponent(id)}`,
      );
    } catch (error) {
      setSaved(false);
      setMessage(storageMessage(error));
    }
  }

  function reset() {
    if (
      !window.confirm(
        "Start a fresh configuration? Unsaved changes will be discarded. Saved builds will stay in My Garage.",
      )
    )
      return;
    setConfig({ ...DEFAULT_CONFIG });
    setName("My 911 Carrera GTS");
    setBuildId(null);
    setSaved(false);
    setMessage("");
    setStep(0);
    setView("front");
    window.history.replaceState(null, "", "/studio");
  }

  return (
    <main className="studio-main">
      <header className="studio-topbar">
        <Link href="/models" className="studio-back">
          <ArrowLeft size={15} /> Model overview
        </Link>
        <span className="studio-wordmark">911 STUDIO</span>
        <Link href="/studio/garage" className="studio-garage-link">
          <Warehouse size={17} />
          <span>My Garage</span>
        </Link>
      </header>

      <div className="studio-workspace">
        <section className="studio-stage" aria-label="Exterior vehicle preview">
          <div className="studio-model-heading">
            <span className="studio-eyebrow">YOUR VISION. YOUR 911.</span>
            <h1>
              911 Carrera <span>GTS.</span>
            </h1>
            <p>A silhouette you know. A signature that is yours.</p>
          </div>
          <StudioPreview config={config} view={view} />
          <div className="studio-viewbar">
            <div
              role="group"
              aria-label="Vehicle view"
              className="studio-view-options"
            >
              {(["front", "side", "rear"] as const).map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={view === item}
                  onClick={() => setView(item)}
                >
                  {item === "front"
                    ? "Front three-quarter"
                    : item === "side"
                      ? "Side profile"
                      : "Rear three-quarter"}
                </button>
              ))}
            </div>
            <button
              className="studio-icon"
              type="button"
              onClick={reset}
              aria-label="Reset configuration"
              title="Reset configuration"
            >
              <RotateCcw size={17} />
            </button>
          </div>
          <div className="studio-stage-caption">
            <span>
              <i style={{ backgroundColor: selected.paint.color }} />
              {selected.paint.name}
            </span>
            <span>Exterior reference image</span>
          </div>
        </section>

        <aside className="studio-options" aria-label="Configuration options">
          <div className="studio-options-heading">
            <span className="studio-eyebrow">MAKE IT YOURS</span>
            <p>Consider every detail.</p>
          </div>
          <div
            className="studio-steps"
            role="group"
            aria-label="Configuration steps"
          >
            {steps.map((label, index) => (
              <button
                type="button"
                key={label}
                aria-pressed={step === index}
                onClick={() => setStep(index)}
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                {label}
              </button>
            ))}
          </div>

          <div className="studio-option-content">
            {step === 0 && (
              <fieldset>
                <legend>Exterior colour</legend>
                <p className="studio-option-subtitle">
                  The first impression. Entirely yours.
                </p>
                <div className="studio-swatches">
                  {PAINTS.map((paint) => (
                    <label key={paint.id} className="studio-paint">
                      <input
                        type="radio"
                        name="paint"
                        value={paint.id}
                        checked={config.paint === paint.id}
                        onChange={() => choose("paint", paint.id)}
                      />
                      <span
                        className="studio-swatch"
                        style={{ backgroundColor: paint.color }}
                      >
                        <Check
                          size={18}
                          color={
                            paint.id === "white" || paint.id === "silver"
                              ? "#111"
                              : "#fff"
                          }
                        />
                      </span>
                      <span>{paint.name}</span>
                      <small>
                        {paint.price ? `+ ${money(paint.price)}` : "Included"}
                      </small>
                    </label>
                  ))}
                </div>
                <div className="studio-option-note">
                  <span className="studio-note-line" />
                  <p>From quiet confidence to unmistakable presence.</p>
                </div>
              </fieldset>
            )}

            {step === 1 && (
              <fieldset>
                <legend>Wheels</legend>
                <p className="studio-option-subtitle">
                  Character, from the ground up.
                </p>
                <div className="studio-choices">
                  {WHEELS.map((wheel) => (
                    <label key={wheel.id} className="studio-choice">
                      <input
                        type="radio"
                        name="wheels"
                        value={wheel.id}
                        checked={config.wheels === wheel.id}
                        onChange={() => choose("wheels", wheel.id)}
                      />
                      <span className="studio-wheel-symbol" aria-hidden="true">
                        {wheel.id === "gts" ? (
                          <CircleDot size={32} />
                        ) : (
                          <CircleDashed size={32} />
                        )}
                      </span>
                      <span>
                        <strong>{wheel.name}</strong>
                        <small>{wheel.detail}</small>
                      </span>
                      <b>
                        {wheel.price ? `+ ${money(wheel.price)}` : "Included"}
                      </b>
                      <Check className="studio-choice-check" size={16} />
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <fieldset>
                <legend>Interior concept</legend>
                <p className="studio-option-subtitle">
                  Your space. Your perspective.
                </p>
                <div className="studio-choices">
                  {TRIMS.map((trim) => (
                    <label key={trim.id} className="studio-choice">
                      <input
                        type="radio"
                        name="trim"
                        value={trim.id}
                        checked={config.trim === trim.id}
                        onChange={() => choose("trim", trim.id)}
                      />
                      <span
                        className="studio-material"
                        style={{ backgroundColor: trim.color }}
                      />
                      <span>
                        <strong>{trim.name}</strong>
                        <small>{trim.detail}</small>
                      </span>
                      <b>
                        {trim.price ? `+ ${money(trim.price)}` : "Included"}
                      </b>
                      <Check className="studio-choice-check" size={16} />
                    </label>
                  ))}
                </div>
                <p className="studio-disclosure">
                  Trim choices are included in your build summary. The vehicle
                  image shows the exterior only.
                </p>
              </fieldset>
            )}

            {step === 3 && (
              <section aria-labelledby="studio-summary">
                <h2 id="studio-summary">Your 911, considered.</h2>
                <p className="studio-option-subtitle">
                  Every choice, in one place.
                </p>
                <dl className="studio-summary">
                  <div>
                    <dt>911 Carrera GTS</dt>
                    <dd>{money(BASE_PRICE)}</dd>
                  </div>
                  {(["paint", "wheels", "trim"] as const).map((key) => (
                    <div key={key}>
                      <dt>{selected[key].name}</dt>
                      <dd>
                        {selected[key].price
                          ? money(selected[key].price)
                          : "Included"}
                      </dd>
                    </div>
                  ))}
                </dl>
                <label
                  className="studio-name-label"
                  htmlFor="studio-build-name"
                >
                  Build name
                </label>
                <input
                  ref={nameInput}
                  id="studio-build-name"
                  className="studio-name-input"
                  value={name}
                  maxLength={48}
                  onChange={(event) => {
                    setName(event.target.value);
                    setSaved(false);
                  }}
                />
                <button
                  className="studio-save"
                  type="button"
                  disabled={!ready}
                  onClick={save}
                >
                  {saved ? <Check size={17} /> : <Save size={17} />}
                  {saved
                    ? "Saved to My Garage"
                    : buildId
                      ? "Update saved build"
                      : "Save to My Garage"}
                </button>
                <p className="studio-disclosure">
                  Stored in this browser only. No account is needed. Clearing
                  browser data removes saved builds.
                </p>
              </section>
            )}
          </div>

          <p
            className="studio-feedback"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {message}
          </p>
          <div className="studio-pricebar">
            <div>
              <span>Concept total</span>
              <strong>{money(totalPrice(config))}</strong>
              <small>USD · Illustrative pricing</small>
            </div>
            {step < 3 ? (
              <button
                type="button"
                className="studio-next"
                onClick={() => setStep(step + 1)}
                aria-label={`Continue to ${steps[step + 1]}`}
              >
                <ArrowRight size={22} />
              </button>
            ) : (
              <Link
                href="/studio/garage"
                className="studio-next"
                aria-label="Open My Garage"
              >
                <ChevronRight size={22} />
              </Link>
            )}
          </div>
          <p className="studio-legal">
            Independent design study. Options, combinations and prices are
            illustrative, not an official Porsche quote or ordering service.
          </p>
        </aside>
      </div>
      <footer className="studio-footer">
        <span>AN EXPRESSION OF INDIVIDUALITY.</span>
        <Link href="/">
          Back to the experience <ArrowRight size={14} />
        </Link>
      </footer>
    </main>
  );
}
