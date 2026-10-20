"use client";

import { useEffect, useState } from "react";
import { ImageOff, LoaderCircle } from "lucide-react";
import renders from "@/lib/studio-renders.json";
import { selections, type Configuration } from "@/lib/studio";

export type StudioView = "front" | "side" | "rear";

export function StudioPreview({
  config,
  view = "front",
  compact = false,
}: {
  config: Configuration;
  view?: StudioView;
  compact?: boolean;
}) {
  const [state, setState] = useState<{
    source: string;
    status: "ready" | "failed";
  } | null>(null);
  const [retry, setRetry] = useState(0);
  const source =
    renders[`${config.paint}-${config.wheels}-${view}` as keyof typeof renders];
  const status = state?.source === source ? state.status : "loading";
  const selected = selections(config);

  useEffect(() => {
    const timeout = window.setTimeout(
      () =>
        setState((current) =>
          current?.source === source ? current : { source, status: "failed" },
        ),
      25_000,
    );
    return () => window.clearTimeout(timeout);
  }, [source, retry]);

  return (
    <div
      className={`studio-preview ${compact ? "studio-preview-compact" : ""}`}
      aria-busy={status === "loading"}
    >
      <img
        key={`${source}-${retry}`}
        src={source}
        alt={`911 Carrera GTS, ${selected.paint.name}, ${selected.wheels.name} wheels, ${view} view`}
        width={1920}
        height={1080}
        loading={compact ? "lazy" : "eager"}
        decoding="async"
        referrerPolicy="no-referrer"
        className={status === "ready" ? "is-ready" : ""}
        onLoad={() => setState({ source, status: "ready" })}
        onError={() => setState({ source, status: "failed" })}
      />
      {status === "loading" && (
        <div className="studio-preview-status" role="status">
          <LoaderCircle size={22} className="studio-spin" />
          <span>Preparing your view</span>
        </div>
      )}
      {status === "failed" && (
        <div className="studio-preview-status" role="status">
          <ImageOff size={24} />
          <span>Vehicle image unavailable</span>
          <small>Your selections are preserved.</small>
          <button
            type="button"
            onClick={() => {
              setState(null);
              setRetry((value) => value + 1);
            }}
          >
            Retry image
          </button>
        </div>
      )}
    </div>
  );
}
