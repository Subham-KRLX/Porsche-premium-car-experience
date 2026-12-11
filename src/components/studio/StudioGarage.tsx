"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  MAX_BUILDS,
  STORAGE_KEY,
  readGarage,
  removeBuild,
  saveBuild,
  selections,
  storageMessage,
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
      setMessage("Enter a name before saving.");
      return;
    }
    try {
      const fresh = readGarage(window.localStorage).find((item) => item.id === build.id);
      if (!fresh) throw new Error("This car was removed in another tab. Reload your garage.");
      setBuilds(saveBuild(window.localStorage, { ...fresh, name, updatedAt: new Date().toISOString() }));
      setEditing(null);
      setMessage("Renamed.");
    } catch (error) {
      setMessage(storageMessage(error));
    }
  }

  function remove(build: SavedBuild) {
    if (!window.confirm(`Delete "${build.name}" from this device? This cannot be undone.`)) return;
    try {
      setBuilds(removeBuild(window.localStorage, build.id));
      setEditing(null);
      setMessage(`${build.name} was deleted.`);
    } catch (error) {
      setMessage(storageMessage(error));
    }
  }

  function clearInvalidGarage() {
    if (!window.confirm("Reset your garage? Its saved cars will be permanently removed.")) return;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      setBuilds([]);
      setIssue("");
      setMessage("Garage reset.");
    } catch (error) {
      setMessage(storageMessage(error));
    }
  }

  return (
    <main className="page">
      <header className="page-head">
        <h1 className="display">Garage</h1>
        <Link className="button" href="/studio">
          <Plus size={18} aria-hidden="true" /> New car
        </Link>
      </header>
      <p className="garage-note" role="status">
        {message || (ready && !issue && builds.length > 0 && `${builds.length} of ${MAX_BUILDS} spaces taken. Saved in this browser only.`)}
      </p>

      {issue ? (
        <div className="garage-empty" role="alert">
          <h2>Your garage needs attention.</h2>
          <p>{issue} Reset only if you are happy to lose the saved cars.</p>
          <button type="button" className="button" onClick={clearInvalidGarage}>
            Reset garage
          </button>
        </div>
      ) : ready && builds.length === 0 ? (
        <div className="garage-empty">
          <h2>Nothing parked here yet.</h2>
          <p>Build a 911 in the studio and it will be waiting here.</p>
          <Link href="/studio" className="button">
            Build a 911
          </Link>
        </div>
      ) : (
        <ul className="garage">
          {builds.map((build) => {
            const { paint, wheels, height } = selections(build.config);
            const href = `/studio?build=${encodeURIComponent(build.id)}`;
            return (
              <li key={build.id}>
                <Link href={href} aria-label={`Edit ${build.name}`} className="garage-photo">
                  <Image
                    src={build.picture ?? "/turbo.webp"}
                    alt={`911 Turbo in ${paint.name}`}
                    fill
                    sizes="(max-width: 700px) 100vw, 50vw"
                    unoptimized={Boolean(build.picture)}
                    className="object-cover"
                  />
                </Link>
                <div className="garage-row">
                  {editing === build.id ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        rename(build);
                      }}
                    >
                      <label className="sr-only" htmlFor={`name-${build.id}`}>
                        Name
                      </label>
                      <input id={`name-${build.id}`} className="field" value={name} maxLength={48} autoFocus onChange={(event) => setName(event.target.value)} />
                      <button type="submit" className="icon-button" aria-label="Save name">
                        <Check size={18} />
                      </button>
                      <button type="button" className="icon-button" aria-label="Cancel" onClick={() => setEditing(null)}>
                        <X size={18} />
                      </button>
                    </form>
                  ) : (
                    <>
                      <h2>{build.name}</h2>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={`Rename ${build.name}`}
                        onClick={() => {
                          setEditing(build.id);
                          setName(build.name);
                          setMessage("");
                        }}
                      >
                        <Pencil size={17} />
                      </button>
                      <button type="button" className="icon-button" aria-label={`Delete ${build.name}`} onClick={() => remove(build)}>
                        <Trash2 size={17} />
                      </button>
                    </>
                  )}
                </div>
                <p>
                  {paint.name}, {wheels.name.toLowerCase()} wheels, {height.name.toLowerCase()} height
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
