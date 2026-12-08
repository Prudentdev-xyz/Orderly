"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { cn } from "cn";
import { mediaUrl } from "@/lib/media";
import { uploadMedia } from "@/lib/upload-media";

// One photo (logo or cover): tap to pick, it's compressed and uploaded
// straight away. Shape "square" for the logo, "wide" for the cover.
export function SinglePhoto({
  value,
  onChange,
  onBusyChange,
  shape,
  label,
}: {
  value: string | null;
  onChange: (path: string | null) => void;
  onBusyChange?: (busy: boolean) => void;
  shape: "square" | "wide";
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = mediaUrl(value);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    onBusyChange?.(true);
    setError(null);
    try {
      onChange(await uploadMedia(file, "store", { maxSide: shape === "square" ? 600 : 1600 }));
    } catch {
      setError("That photo didn't upload. Try again.");
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className={cn("relative", shape === "square" ? "size-24" : "aspect-[3/1] w-full")}>
        <button
          type="button"
          onClick={() => input.current?.click()}
          aria-label={value ? `Change ${label}` : `Add ${label}`}
          className={cn(
            "relative grid size-full place-items-center overflow-hidden border-2 border-dashed border-border bg-card text-sm font-semibold text-deep-sea transition-colors active:bg-mist",
            shape === "square" ? "rounded-2xl" : "rounded-2xl",
            url && "border-solid border-transparent",
          )}
        >
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- compressed on upload
            <img src={url} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <span className="flex flex-col items-center gap-1">
              <Camera className="size-6" aria-hidden />
              {shape === "square" ? "Logo" : "Add cover photo"}
            </span>
          )}
          {busy && (
            <span className="absolute inset-0 grid place-items-center bg-paper/70">
              <Loader2 className="size-6 animate-spin text-ink" aria-label="Uploading" />
            </span>
          )}
        </button>
        {url && !busy && (
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Remove ${label}`}
            className="absolute -top-2 -right-2 grid size-8 place-items-center rounded-full bg-ink text-paper shadow"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
