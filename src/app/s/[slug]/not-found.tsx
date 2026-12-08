"use client";

import Link from "next/link";
import { useStore } from "./store-context";

// Inside a live store: a product link that no longer works.
export default function ProductNotFound() {
  const { slug } = useStore();
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-24 text-center">
      <h1 className="text-2xl font-semibold tracking-[-0.02em] md:text-3xl">This item isn&apos;t available</h1>
      <p className="text-[15px] text-(--s-muted) md:text-base">It may have sold out or been taken down.</p>
      <Link
        href={`/s/${slug}`}
        className="mt-2 flex h-12 items-center rounded-xl bg-(--s-button) px-6 text-base font-semibold text-(--s-button-text)"
      >
        See all products
      </Link>
    </div>
  );
}
