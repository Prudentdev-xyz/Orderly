import Link from "next/link";
import { OrderlyLogo } from "@/components/brand/orderly-logo";
import { Swoosh } from "@/components/brand/swoosh";
import { buttonVariants } from "@/components/ui/button";

// Placeholder home until the marketing page exists. Brand cover layout:
// logo and line on the left half, swoosh on the right.
export default function Home() {
  return (
    <main className="relative flex flex-1 flex-col overflow-hidden bg-ink text-paper">
      {/* Swoosh anchored to the bottom edge, text stays on the plain side. */}
      <div className="absolute inset-x-0 bottom-0 h-[34%]">
        <Swoosh tone="dark" />
      </div>
      <div className="relative mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 px-6 pt-16 pb-[38vh]">
        <OrderlyLogo size={48} variant="color-dark" />
        <div className="flex flex-col gap-3">
          <h1 className="text-[40px] leading-[44px] font-semibold tracking-[-0.025em] text-balance">
            Turn chats into paid orders.
          </h1>
          <p className="text-lg text-sky">
            Orders, payments, stock and your store in one app.
          </p>
        </div>
        <Link
          href="/login"
          className={buttonVariants({ size: "touch", className: "w-full sm:w-auto" })}
        >
          Open my shop
        </Link>
      </div>
    </main>
  );
}
