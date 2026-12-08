"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { Check, ExternalLink, Loader2 } from "lucide-react";
import { cn } from "cn";
import { THEMES, getTheme, type ThemeSlug } from "@/lib/themes";
import { mediaUrl } from "@/lib/media";
import { Button } from "@/components/ui/button";
import { Field, FieldError, Hint, Input, Label, Textarea } from "@/components/ui/field";
import { SinglePhoto } from "@/components/single-photo";
import { StorePreview, type PreviewProduct } from "@/components/store-preview";
import { saveStore, setPublished, type StoreState } from "../../store-actions";

type StoreValue = {
  name: string;
  slug: string;
  about: string;
  phone: string;
  address: string;
  delivery: string;
  theme: string;
  logoPath: string | null;
  coverPath: string | null;
  published: boolean;
};

export function StoreForm({
  host,
  store,
  categories,
  products,
  productCount,
}: {
  host: string;
  store: StoreValue;
  categories: string[];
  products: PreviewProduct[];
  productCount: number;
}) {
  const [state, action, saving] = useActionState<StoreState, FormData>(saveStore, {});
  const [name, setName] = useState(store.name);
  const [about, setAbout] = useState(store.about);
  const [theme, setTheme] = useState<ThemeSlug>(getTheme(store.theme).slug);
  const [logo, setLogo] = useState(store.logoPath);
  const [cover, setCover] = useState(store.coverPath);
  const [uploads, setUploads] = useState(0);
  const [dirty, setDirty] = useState(false);
  const busy = (b: boolean) => setUploads((n) => n + (b ? 1 : -1));
  const touch = () => setDirty(true);

  const t = getTheme(theme);
  const saved = state.ok && !dirty;

  return (
    <div className="flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_280px] xl:items-start xl:gap-x-12 xl:gap-y-8">
      <div className="xl:col-start-1">
        <Publish published={store.published} url={`${host}/s/${store.slug}`} hasProducts={productCount > 0} />
      </div>

      {/* Laptops: pinned on the right while the form scrolls. */}
      <div className="mx-auto w-full max-w-[300px] xl:sticky xl:top-10 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:max-w-none">
        <StorePreview
          theme={t}
          name={name}
          about={about}
          logoUrl={mediaUrl(logo)}
          coverUrl={mediaUrl(cover)}
          categories={categories}
          products={products}
        />
        <p className="mt-3 text-center text-sm text-muted-foreground">Live preview. Changes show here as you make them.</p>
      </div>

      <form
        action={(fd) => {
          setDirty(false);
          action(fd);
        }}
        onChange={touch}
        className="flex flex-col gap-8 xl:col-start-1"
        noValidate
      >
        <input type="hidden" name="theme" value={theme} />
        <input type="hidden" name="logoPath" value={logo ?? ""} />
        <input type="hidden" name="coverPath" value={cover ?? ""} />

        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.01em]">Colour theme</h2>
          <div role="radiogroup" aria-label="Colour theme" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {THEMES.map((th) => {
              const on = th.slug === theme;
              return (
                <button
                  key={th.slug}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setTheme(th.slug);
                    touch();
                  }}
                  className={cn(
                    "flex flex-col gap-2 rounded-2xl border-2 p-2 text-left transition-colors",
                    on ? "border-ink bg-mist" : "border-border bg-card",
                  )}
                >
                  <span className="relative flex h-14 items-end gap-1.5 overflow-hidden rounded-xl p-2" style={{ background: th.bg }}>
                    <span className="h-5 flex-1 rounded-md" style={{ background: th.button }} />
                    <span className="size-5 rounded-full" style={{ background: th.accent }} />
                    <span className="absolute top-2 left-2 h-1.5 w-10 rounded-full" style={{ background: th.text }} />
                    {on && (
                      <span className="absolute top-1.5 right-1.5 grid size-5 place-items-center rounded-full bg-ink text-paper">
                        <Check className="size-3.5" strokeWidth={3} aria-hidden />
                      </span>
                    )}
                    {(th.bg === "#FFFFFF" || th.bg.startsWith("#F")) && (
                      <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-ink/10 ring-inset" />
                    )}
                  </span>
                  <span className="px-1 pb-1">
                    <span className="block text-sm font-semibold">{th.name}</span>
                    <span className="line-clamp-1 block text-xs text-muted-foreground">{th.suits}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <h2 className="text-xl font-semibold tracking-[-0.01em]">Logo and cover</h2>
          <div className="flex flex-col gap-5 md:flex-row md:items-start">
          <div className="flex items-start gap-4 md:w-56 md:shrink-0 md:flex-col md:gap-2">
            <SinglePhoto value={logo} onChange={(p) => { setLogo(p); touch(); }} onBusyChange={busy} shape="square" label="logo" />
            <Hint className="pt-2 md:pt-0">Square works best. It shows at the top of your store.</Hint>
          </div>
          <Field className="md:flex-1">
            <SinglePhoto value={cover} onChange={(p) => { setCover(p); touch(); }} onBusyChange={busy} shape="wide" label="cover photo" />
            <Hint>A wide photo. Your store name sits on top of it.</Hint>
          </Field>
          </div>
          <FieldError>{state.fields?.photos}</FieldError>
        </section>

        <section className="flex flex-col gap-5">
          <h2 className="text-xl font-semibold tracking-[-0.01em]">Details</h2>
          <div className="grid gap-5 md:grid-cols-2">
          <Field>
            <Label htmlFor="name">Store name</Label>
            <Input id="name" name="name" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(state.fields?.name) || undefined} />
            <FieldError>{state.fields?.name}</FieldError>
          </Field>
          <Field className="md:col-span-2">
            <Label htmlFor="about">About line</Label>
            <Textarea
              id="about"
              name="about"
              maxLength={280}
              rows={3}
              placeholder="Clean, original sneakers. Delivery across Lagos in 24 hours."
              value={about}
              onChange={(e) => setAbout(e.target.value)}
            />
            <Hint className="tabular text-right">{about.length}/280</Hint>
            <FieldError>{state.fields?.about}</FieldError>
          </Field>
          <Field>
            <Label htmlFor="phone">Phone on your store</Label>
            <Input id="phone" name="phone" type="tel" inputMode="tel" placeholder="0803 123 4567" defaultValue={store.phone} aria-invalid={Boolean(state.fields?.phone) || undefined} />
            <FieldError>{state.fields?.phone}</FieldError>
          </Field>
          <Field>
            <Label htmlFor="address">
              Address <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input id="address" name="address" maxLength={200} placeholder="Moremi Hall, UNILAG" defaultValue={store.address} />
            <FieldError>{state.fields?.address}</FieldError>
          </Field>
          <Field>
            <Label htmlFor="delivery">
              Delivery fee (₦) <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input id="delivery" name="delivery" inputMode="decimal" placeholder="2,500" defaultValue={store.delivery} aria-invalid={Boolean(state.fields?.delivery) || undefined} />
            <Hint>Added to every order from your store page. Leave empty if you agree delivery with each buyer.</Hint>
            <FieldError>{state.fields?.delivery}</FieldError>
          </Field>
          </div>
        </section>

        <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-5 border-t border-border bg-background/95 px-5 py-3 backdrop-blur md:bottom-4 md:mx-0 md:flex md:items-center md:justify-end md:gap-4 md:rounded-2xl md:border md:bg-card/95 md:px-4 md:shadow-sm">
          <FieldError>{state.error}</FieldError>
          <Button type="submit" size="touch" className="w-full md:w-auto md:min-w-44" disabled={saving || uploads > 0}>
            {saving || uploads > 0 ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : saved ? (
              <Check aria-hidden />
            ) : null}
            {uploads > 0 ? "Uploading photo…" : saved ? "Saved" : "Save store"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function Publish({ published, url, hasProducts }: { published: boolean; url: string; hasProducts: boolean }) {
  const [on, setOn] = useState(published);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <section className={cn("flex flex-col gap-3 rounded-2xl border-2 p-4", on ? "border-aqua bg-aqua/15" : "border-border bg-card")}>
      <div className="flex items-center justify-between gap-4">
        <span className="flex flex-col">
          <span className="text-base font-semibold">{on ? "Your store is live" : "Your store is not live"}</span>
          <span className="text-sm text-muted-foreground">
            {on ? "Anyone with the link can see it and order." : hasProducts ? "Turn it on when you're ready for buyers." : "Add a product first, then turn it on."}
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label="Publish store"
          disabled={pending}
          onClick={() => {
            const next = !on;
            setOn(next);
            setError(null);
            start(async () => {
              const r = await setPublished(next);
              if (!r.ok) {
                setOn(!next);
                setError(r.message);
              }
            });
          }}
          className={cn(
            "relative h-8 w-14 shrink-0 rounded-full transition-colors focus-visible:ring-3 focus-visible:ring-signal/40 focus-visible:outline-none disabled:opacity-70",
            on ? "bg-ink" : "bg-border",
          )}
        >
          <span className={cn("absolute top-1 left-1 size-6 rounded-full bg-white shadow-sm transition-transform", on && "translate-x-6")} />
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}{" "}
          {!hasProducts && (
            <Link href="/app/products/new" className="text-link underline underline-offset-4">
              Add a product
            </Link>
          )}
        </p>
      )}
      {on && (
        <Link href={`/s/${url.split("/s/")[1]}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-semibold break-all text-link">
          {url}
          <ExternalLink className="size-4 shrink-0" aria-hidden />
        </Link>
      )}
    </section>
  );
}
