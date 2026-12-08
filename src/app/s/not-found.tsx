import Link from "next/link";
import { OrderlyLogo } from "@/components/brand/orderly-logo";

// A store link that doesn't open: wrong address, or the store isn't live.
export default function StoreNotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 bg-paper px-6 py-20 text-center text-ink">
      <OrderlyLogo size={32} />
      <h1 className="mt-4 text-[28px] leading-tight font-semibold tracking-[-0.02em] md:text-4xl">This store isn&apos;t open</h1>
      <p className="max-w-sm text-base text-graphite md:text-lg">
        Check the link with the seller. The store may not be live yet.
      </p>
      <Link href="/" className="mt-2 text-[15px] font-semibold underline underline-offset-4">
        What is Orderly?
      </Link>
    </main>
  );
}
