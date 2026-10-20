"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Pencil,
  Plus,
  Trash2,
  Warehouse,
  X,
} from "lucide-react";
import { StudioPreview } from "./StudioPreview";
import {
  MAX_BUILDS,
  STORAGE_KEY,
  money,
  readGarage,
  removeBuild,
  saveBuild,
  selections,
  storageMessage,
  totalPrice,
  type SavedBuild,
} from "@/lib/studio";

export function StudioGarage() {
  const [builds, setBuilds] = useState<SavedBuild[]>([]);
  const [ready, setReady] = useState(false);
  const [issue, setIssue] = useState("");
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    const refresh = () => {
      try {
        setBuilds(readGarage(window.localStorage));
        setIssue("");
      } catch (error) {
        setIssue(storageMessage(error));
      }
      setReady(true);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) refresh();
    };
    refresh();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function rename(build: SavedBuild) {
    if (!name.trim()) {
      setMessage("Enter a build name before saving.");
      return;
    }
    try {
      const fresh = readGarage(window.localStorage).find(
        (item) => item.id === build.id,
      );
      if (!fresh)
        throw new Error(
          "This build was removed in another tab. Reload your garage.",
        );
      setBuilds(
        saveBuild(window.localStorage, {
          ...fresh,
          name,
          updatedAt: new Date().toISOString(),
        }),
      );
      setEditing(null);
      setMessage("Build renamed.");
    } catch (error) {
      setMessage(storageMessage(error));
    }
  }

  function remove(build: SavedBuild) {
    if (
      !window.confirm(
        `Delete "${build.name}" from this device? This cannot be undone.`,
      )
    )
      return;
    try {
      setBuilds(removeBuild(window.localStorage, build.id));
      setEditing(null);
      setMessage("Build removed from My Garage.");
    } catch (error) {
      setMessage(storageMessage(error));
    }
  }

  function clearInvalidGarage() {
    if (
      !window.confirm(
        "Reset this studio's saved garage? Its existing builds will be permanently removed. Other browser data will not be changed.",
      )
    )
      return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setBuilds([]);
      setIssue("");
      setMessage("Garage reset. You can save a fresh build.");
    } catch (error) {
      setMessage(storageMessage(error));
    }
  }

  return (
    <main className="studio-main studio-garage">
      <header className="studio-topbar">
        <Link href="/studio" className="studio-back">
          <ArrowLeft size={15} /> Back to Studio
        </Link>
        <span className="studio-wordmark">911 STUDIO</span>
        <span className="studio-garage-link">
          <Warehouse size={17} /> My Garage
        </span>
      </header>
      <div className="studio-garage-heading">
        <div>
          <span className="studio-eyebrow">A COLLECTION OF YOUR OWN</span>
          <h1>
            My Garage<span>.</span>
          </h1>
          <p>Your choices. Ready when you are.</p>
        </div>
        <Link className="studio-new-build" href="/studio">
          <Plus size={17} /> New configuration
        </Link>
      </div>
      <div className="studio-garage-meta">
        <span>
          {ready ? `${builds.length} / ${MAX_BUILDS} builds` : "Loading garage"}
        </span>
        <span>Saved on this browser only</span>
      </div>
      <p className="studio-feedback" role="status" aria-live="polite">
        {message}
      </p>
      {issue ? (
        <div className="studio-empty" role="alert">
          <Warehouse size={32} />
          <h2>Your garage needs attention.</h2>
          <p>{issue}</p>
          <p>
            Nothing has been overwritten. Reset only if you are happy to discard
            this studio&apos;s saved data.
          </p>
          <button type="button" onClick={clearInvalidGarage}>
            Reset saved garage
          </button>
        </div>
      ) : !ready ? (
        <div className="studio-empty">
          <p>Loading saved configurations...</p>
        </div>
      ) : builds.length === 0 ? (
        <div className="studio-empty">
          <Warehouse size={38} />
          <h2>Every collection starts with one.</h2>
          <p>Give your first 911 a place in the garage.</p>
          <Link href="/studio" className="studio-new-build">
            Configure your 911 <ArrowUpRight size={17} />
          </Link>
        </div>
      ) : (
        <div className="studio-garage-grid">
          {builds.map((build) => {
            const selected = selections(build.config);
            return (
              <article className="studio-build" key={build.id}>
                <Link
                  href={`/studio?build=${encodeURIComponent(build.id)}`}
                  aria-label={`Edit ${build.name}`}
                  className="studio-build-image"
                >
                  <StudioPreview config={build.config} compact />
                  <ArrowUpRight size={20} className="studio-build-arrow" />
                </Link>
                <div className="studio-build-content">
                  <span className="studio-eyebrow">911 CARRERA GTS</span>
                  {editing === build.id ? (
                    <form
                      className="studio-rename"
                      onSubmit={(event) => {
                        event.preventDefault();
                        rename(build);
                      }}
                    >
                      <label
                        className="studio-sr-only"
                        htmlFor={`name-${build.id}`}
                      >
                        Build name
                      </label>
                      <input
                        id={`name-${build.id}`}
                        value={name}
                        maxLength={48}
                        required
                        autoFocus
                        onChange={(event) => setName(event.target.value)}
                      />
                      <button
                        type="submit"
                        className="studio-icon"
                        title="Save name"
                        aria-label="Save name"
                      >
                        <Check size={17} />
                      </button>
                      <button
                        type="button"
                        className="studio-icon"
                        title="Cancel rename"
                        aria-label="Cancel rename"
                        onClick={() => setEditing(null)}
                      >
                        <X size={17} />
                      </button>
                    </form>
                  ) : (
                    <h2>{build.name}</h2>
                  )}
                  <p>
                    {selected.paint.name} / {selected.wheels.name}
                  </p>
                  <p>{selected.trim.name}</p>
                  <div className="studio-build-bottom">
                    <div>
                      <small>Concept total</small>
                      <strong>{money(totalPrice(build.config))}</strong>
                    </div>
                    <div className="studio-build-tools">
                      <button
                        className="studio-icon"
                        type="button"
                        title="Rename build"
                        aria-label={`Rename ${build.name}`}
                        onClick={() => {
                          setEditing(build.id);
                          setName(build.name);
                          setMessage("");
                        }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="studio-icon"
                        type="button"
                        title="Delete build"
                        aria-label={`Delete ${build.name}`}
                        onClick={() => remove(build)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <Link
                    className="studio-edit-link"
                    href={`/studio?build=${encodeURIComponent(build.id)}`}
                  >
                    Continue configuring <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <footer className="studio-footer">
        <span>Independent concept. Illustrative prices in USD.</span>
        <Link href="/studio">
          Return to Studio <ArrowUpRight size={14} />
        </Link>
      </footer>
    </main>
  );
}
