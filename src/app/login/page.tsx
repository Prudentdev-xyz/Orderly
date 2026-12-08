import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderlyLogo } from "@/components/brand/orderly-logo";
import { Swoosh } from "@/components/brand/swoosh";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return (
    // Phones: brand header on top, form below. Laptops: brand panel on the
    // left half, form centred on the right half.
    <div className="flex flex-1 flex-col lg:grid lg:min-h-dvh lg:grid-cols-2">
      {/* Brand header: Navy Black with the swoosh anchored bottom right and the
          text on the plain side (Docs/Brand.md section 8). */}
      <header className="relative overflow-hidden bg-ink px-6 pt-10 pb-24 text-paper lg:flex lg:flex-col lg:justify-center lg:px-16 lg:py-16">
        <div className="absolute inset-x-0 bottom-0 h-16 lg:h-48">
          <Swoosh tone="dark" />
        </div>
        <div className="relative mx-auto flex w-full max-w-md flex-col gap-8 lg:mx-0 lg:-mt-24 lg:gap-12">
          <OrderlyLogo size={40} variant="color-dark" />
          <div className="flex max-w-[17rem] flex-col gap-2 lg:max-w-md lg:gap-4">
            <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] text-balance lg:text-5xl lg:leading-[1.05] lg:tracking-[-0.03em]">
              Sign in to your shop
            </h1>
            <p className="text-base text-mist lg:text-xl">Turn chats into paid orders.</p>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-10 lg:justify-center lg:py-16">
        <Suspense fallback={<div className="mt-8 h-64" />}>
          <LoginForm />
        </Suspense>
        <p className="mt-auto pt-10 text-sm text-muted-foreground lg:mt-0">
          New here? Signing in creates your shop. No password needed.
        </p>
      </main>
    </div>
  );
}
