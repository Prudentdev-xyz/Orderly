import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderlyLogo } from "@/components/brand/orderly-logo";
import { Swoosh } from "@/components/brand/swoosh";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <>
      {/* Brand header: Navy Black with the swoosh anchored bottom right and the
          text on the plain side (Docs/Brand.md section 8). */}
      <header className="relative overflow-hidden bg-ink px-6 pt-10 pb-24 text-paper">
        <div className="absolute inset-x-0 bottom-0 h-16">
          <Swoosh tone="dark" />
        </div>
        <div className="relative mx-auto flex max-w-md flex-col gap-8">
          <OrderlyLogo size={40} variant="color-dark" />
          <div className="flex max-w-[17rem] flex-col gap-2">
            <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] text-balance">
              Sign in to your shop
            </h1>
            <p className="text-base text-mist">Turn chats into paid orders.</p>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-6 pb-10">
        <Suspense fallback={<div className="mt-8 h-64" />}>
          <LoginForm />
        </Suspense>
        <p className="mt-auto pt-10 text-sm text-muted-foreground">
          New here? Signing in creates your shop. No password needed.
        </p>
      </main>
    </>
  );
}
