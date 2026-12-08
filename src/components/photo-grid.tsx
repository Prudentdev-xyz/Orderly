"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { mediaUrl } from "@/lib/media";
import { uploadMedia } from "@/lib/upload-media";

type Tile = { key: string; path?: string; preview?: string; failed?: boolean };

// Product photos: up to 8, first one is the cover. Each photo is compressed
// on the phone and uploaded as soon as it is picked.
export function PhotoGrid({
  value,
  onChange,
  onBusyChange,
  max = 8,
}: {
  value: string[];
  /** Receives an updater, so uploads that finish together don't overwrite each other. */
  onChange: (update: (paths: string[]) => string[]) => void;
  onBusyChange?: (busy: boolean) => void;
  max?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Tile[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const room = max - value.length - pending.length;
    const chosen = Array.from(files).slice(0, Math.max(0, room));
    if (files.length > chosen.length) setError(`Up to ${max} photos per product.`);
    const tiles = chosen.map((f) => ({ key: crypto.randomUUID(), preview: URL.createObjectURL(f), file: f }));
    if (!tiles.length) return;
    setPending((p) => [...p, ...tiles.map(({ key, preview }) => ({ key, preview }))]);
    onBusyChange?.(true);

    await Promise.all(
      tiles.map(async (t) => {
        try {
          const path = await uploadMedia(t.file, "products");
          onChange((paths) => [...paths, path]);
          setPending((p) => p.filter((x) => x.key !== t.key));
        } catch {
          setPending((p) => p.map((x) => (x.key === t.key ? { ...x, failed: true } : x)));
          setError("A photo didn't upload. Check your connection and try again.");
        } finally {
          URL.revokeObjectURL(t.preview);
        }
      }),
    );
    onBusyChange?.(false);
  }

  const full = value.length + pending.filter((p) => !p.failed).length >= max;

  return (
    <div className="flex flex-col gap-2">
      <ul className="grid grid-cols-3 gap-2">
        {value.map((path, i) => (
          <li key={path} className="relative aspect-square overflow-hidden rounded-xl bg-mist">
            {/* eslint-disable-next-line @next/next/no-img-element -- compressed on upload */}
            <img src={mediaUrl(path) ?? ""} alt={i === 0 ? "Cover photo" : `Photo ${i + 1}`} className="size-full object-cover" />
            {i === 0 && (
              <span className="absolute bottom-1.5 left-1.5 rounded-full bg-ink/80 px-2 py-0.5 text-[11px] font-semibold text-paper">
                Cover
              </span>
            )}
            <button
              type="button"
              onClick={() => onChange((paths) => paths.filter((p) => p !== path))}
              aria-label={`Remove photo ${i + 1}`}
              className="absolute top-1 right-1 grid size-8 place-items-center rounded-full bg-ink/70 text-paper"
            >
              <X className="size-4" aria-hidden />
            </button>
            {i > 0 && (
              <button
                type="button"
                onClick={() => onChange((paths) => [path, ...paths.filter((p) => p !== path)])}
                className="absolute bottom-1 left-1 rounded-full bg-paper/90 px-2 py-1 text-[11px] font-semibold text-ink"
              >
                Make cover
              </button>
            )}
          </li>
        ))}
        {pending.map((t) => (
          <li key={t.key} className="relative aspect-square overflow-hidden rounded-xl bg-mist">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
            <img src={t.preview} alt="" className="size-full object-cover opacity-50" />
            <span className="absolute inset-0 grid place-items-center">
              {t.failed ? (
                <button
                  type="button"
                  onClick={() => setPending((p) => p.filter((x) => x.key !== t.key))}
                  className="rounded-full bg-danger px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Failed · remove
                </button>
              ) : (
                <Loader2 className="size-6 animate-spin text-ink" aria-label="Uploading" />
              )}
            </span>
          </li>
        ))}
        {!full && (
          <li>
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border bg-card text-sm font-semibold text-deep-sea transition-colors active:bg-mist"
            >
              <ImagePlus className="size-6" aria-hidden />
              {value.length ? "Add more" : "Add photos"}
            </button>
          </li>
        )}
      </ul>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          pick(e.target.files);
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
