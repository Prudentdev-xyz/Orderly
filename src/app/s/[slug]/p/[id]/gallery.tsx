"use client";

import { useRef, useState } from "react";
import { ImageIcon } from "lucide-react";
import { cn } from "cn";

// Phones: swipe between photos, dots show where you are.
// Tablet and up: the big photo with thumbnails under it.
export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const strip = useRef<HTMLDivElement>(null);

  if (photos.length === 0) {
    return (
      <div className="grid aspect-square place-items-center rounded-2xl bg-(--s-card) md:rounded-3xl">
        <ImageIcon className="size-10 opacity-35" aria-hidden />
      </div>
    );
  }

  const go = (i: number) => {
    setIndex(i);
    const el = strip.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <div
          ref={strip}
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== index) setIndex(i);
          }}
          className="flex aspect-square snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl bg-(--s-card) [scrollbar-width:none] md:rounded-3xl [&::-webkit-scrollbar]:hidden"
          aria-label={`Photos of ${name}`}
        >
          {photos.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- compressed on upload
            <img
              key={src}
              src={src}
              alt={i === 0 ? name : `${name}, photo ${i + 1}`}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : undefined}
              className="size-full shrink-0 snap-center object-cover"
            />
          ))}
        </div>
        {photos.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden" aria-hidden>
            {photos.map((src, i) => (
              <span key={src} className={cn("h-1.5 rounded-full bg-white shadow transition-all", i === index ? "w-5" : "w-1.5 opacity-60")} />
            ))}
          </div>
        )}
      </div>

      {photos.length > 1 && (
        <div className="hidden grid-cols-5 gap-3 md:grid lg:grid-cols-6">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "aspect-square overflow-hidden rounded-xl bg-(--s-card) ring-offset-2 ring-offset-(--s-bg) transition",
                i === index ? "ring-2 ring-(--s-text)" : "opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- compressed on upload */}
              <img src={src} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
