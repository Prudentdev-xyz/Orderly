"use client";

import { useActionState } from "react";
import { Check, Loader2, MapPin, Phone } from "lucide-react";
import { displayPhone } from "@/lib/format";
import { PoweredBy } from "@/components/brand/powered-by";
import { joinList, type JoinState } from "./actions";
import { Logo } from "./store-header";

export function StoreFooter({
  slug,
  name,
  about,
  phone,
  address,
  logoUrl,
  dark,
}: {
  slug: string;
  name: string;
  about: string;
  phone: string | null;
  address: string;
  logoUrl: string | null;
  dark: boolean;
}) {
  const [state, action, pending] = useActionState<JoinState, FormData>(joinList.bind(null, slug), {});

  return (
    <footer className="mt-16 border-t border-(--s-text)/10 bg-(--s-card)">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 md:grid-cols-2 md:px-6 md:py-12 lg:grid-cols-[1.2fr_1fr_1.3fr] lg:gap-12 lg:px-8">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Logo name={name} logoUrl={logoUrl} />
            <p className="text-lg font-semibold tracking-[-0.01em]">{name}</p>
          </div>
          {about && <p className="max-w-sm text-[15px] leading-relaxed text-(--s-muted)">{about}</p>}
        </div>

        {(phone || address) && (
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold">Contact</h2>
            {phone && (
              <a href={`tel:${phone}`} className="flex w-fit items-center gap-2.5 text-[15px] hover:underline">
                <Phone className="size-4 text-(--s-muted)" aria-hidden />
                {displayPhone(phone)}
              </a>
            )}
            {address && (
              <p className="flex items-start gap-2.5 text-[15px]">
                <MapPin className="mt-0.5 size-4 shrink-0 text-(--s-muted)" aria-hidden />
                {address}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 md:col-span-2 lg:col-span-1">
          <h2 className="text-sm font-semibold">Hear about new stock</h2>
          {state.ok ? (
            <p className="flex items-center gap-2 text-[15px]">
              <Check className="size-4" aria-hidden />
              You&apos;re on the list. {name} will message you on WhatsApp.
            </p>
          ) : (
            <form action={action} className="flex flex-col gap-2" noValidate>
              <p className="text-[15px] text-(--s-muted)">Leave your WhatsApp number and {name} will let you know.</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="flex-1">
                  <span className="sr-only">WhatsApp number</span>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    placeholder="0803 123 4567"
                    aria-invalid={Boolean(state.error) || undefined}
                    className="h-12 w-full rounded-xl border border-(--s-text)/15 bg-(--s-bg) px-4 text-base text-(--s-text) outline-none placeholder:text-(--s-muted) focus-visible:border-(--s-button) focus-visible:ring-2 focus-visible:ring-(--s-button)/30"
                  />
                </label>
                <button
                  type="submit"
                  disabled={pending}
                  className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-(--s-button) px-5 text-base font-semibold text-(--s-button-text) transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
                  Notify me
                </button>
              </div>
              {state.error && (
                <p role="alert" className="text-sm font-medium">
                  {state.error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>

      <div className="flex justify-center border-t border-(--s-text)/10 px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-8">
        <PoweredBy tone={dark ? "light" : "dark"} />
      </div>
    </footer>
  );
}
