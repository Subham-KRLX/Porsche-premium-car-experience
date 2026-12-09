"use client";

import { useCallback, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { ImageOff } from "lucide-react";

/** A filled image that shows a placeholder until it loads, and a quiet fallback if it fails. */
export function FadeImage({ alt, ...props }: ImageProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  // An image can finish loading before hydration, when its load event has no listener yet.
  const checkLoaded = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete) setStatus(image.naturalWidth > 0 ? "ready" : "failed");
  }, []);

  return (
    <>
      {status !== "ready" && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center bg-zinc-900 ${
            status === "loading" ? "animate-pulse" : ""
          }`}
        >
          {status === "failed" && <ImageOff size={28} className="text-zinc-600" />}
        </div>
      )}
      <div
        className={`absolute inset-0 transition-opacity duration-700 ${
          status === "ready" ? "opacity-100" : "opacity-0"
        }`}
      >
        <Image
          {...props}
          alt={alt}
          ref={checkLoaded}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("failed")}
        />
      </div>
    </>
  );
}
