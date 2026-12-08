"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Field, FieldError, Hint, Input, Label, Textarea } from "@/components/ui/field";
import { PhotoGrid } from "@/components/photo-grid";
import { saveProduct, type ProductState } from "../../products-actions";

type Variant = { id?: string; key: string; label: string; stock: string };

export type ProductFormValue = {
  id: string;
  name: string;
  description: string;
  priceKobo: number;
  categoryId: string;
  photos: string[];
  stock: number;
  hidden: boolean;
  variants: { id: string; label: string; stock: number }[];
};

export function ProductForm({
  categories,
  product,
}: {
  categories: { id: string; name: string }[];
  product?: ProductFormValue;
}) {
  const [state, action, saving] = useActionState<ProductState, FormData>(saveProduct, {});
  const [photos, setPhotos] = useState<string[]>(product?.photos ?? []);
  const [hasVariants, setHasVariants] = useState((product?.variants.length ?? 0) > 0);
  const [variants, setVariants] = useState<Variant[]>(
    product?.variants.length
      ? product.variants.map((v) => ({ id: v.id, key: v.id, label: v.label, stock: String(v.stock) }))
      : [{ key: "v0", label: "", stock: "" }],
  );
  const [hidden, setHidden] = useState(product?.hidden ?? false);
  const [uploading, setUploading] = useState(false);

  const total = variants.reduce((s, v) => s + (Number(v.stock) || 0), 0);

  return (
    <form action={action} className="flex flex-1 flex-col" noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />
      <input type="hidden" name="hasVariants" value={hasVariants ? "yes" : "no"} />
      <input type="hidden" name="hidden" value={hidden ? "yes" : "no"} />
      <input
        type="hidden"
        name="variants"
        value={JSON.stringify(variants.map((v) => ({ id: v.id, label: v.label, stock: Number(v.stock || 0) })))}
      />

      <div className="flex flex-col gap-7 px-5 pt-5 pb-8 md:px-4 md:pt-8 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-12">
        <Field className="lg:sticky lg:top-24">
          <Label>Photos</Label>
          <PhotoGrid value={photos} onChange={setPhotos} onBusyChange={setUploading} />
          <Hint>The first photo is the one buyers see first.</Hint>
          <FieldError>{state.fields?.photos}</FieldError>
        </Field>

        <div className="flex flex-col gap-7">
        <Field>
          <Label htmlFor="name">Name</Label>
          <Input
            id="name"
            name="name"
            maxLength={100}
            placeholder="Air Force 1, white"
            defaultValue={product?.name}
            aria-invalid={Boolean(state.fields?.name) || undefined}
          />
          <FieldError>{state.fields?.name}</FieldError>
        </Field>

        <Field>
          <Label htmlFor="price">Price</Label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-base font-semibold text-muted-foreground">
              ₦
            </span>
            <Input
              id="price"
              name="price"
              inputMode="decimal"
              autoComplete="off"
              placeholder="15,000"
              className="tabular pl-9"
              defaultValue={product ? formatPlain(product.priceKobo) : undefined}
              aria-invalid={Boolean(state.fields?.price) || undefined}
            />
          </div>
          <FieldError>{state.fields?.price}</FieldError>
        </Field>

        <Field>
          <Label htmlFor="categoryId">Category</Label>
          <select
            id="categoryId"
            name="categoryId"
            defaultValue={product?.categoryId ?? ""}
            className="h-12 w-full appearance-none rounded-xl border border-border bg-card bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22 fill=%22none%22 stroke=%22%235b6670%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22><path d=%22m5 8 5 5 5-5%22/></svg>')] bg-[position:right_14px_center] bg-no-repeat px-4 pr-10 text-base outline-none focus-visible:border-ink focus-visible:ring-3 focus-visible:ring-signal/40"
          >
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <Hint>
            {categories.length ? "Categories are the tabs on your store. " : "No categories yet. "}
            <Link href="/app/products/categories" className="font-semibold text-link underline underline-offset-4">
              {categories.length ? "Edit categories" : "Add categories"}
            </Link>
          </Hint>
        </Field>

        <Field>
          <Label htmlFor="description">
            Description <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="description"
            name="description"
            maxLength={1000}
            placeholder="Sizes, material, how it fits, delivery time…"
            defaultValue={product?.description}
          />
        </Field>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-3 text-sm font-semibold">Stock</legend>
          <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-card px-4">
            <span className="text-base">Has options like size or colour</span>
            <Switch checked={hasVariants} onChange={setHasVariants} label="Has options like size or colour" />
          </label>

          <AnimatePresence mode="wait" initial={false}>
            {hasVariants ? (
              <motion.div
                key="variants"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex flex-col gap-2"
              >
                <div className="grid grid-cols-[1fr_6.5rem_2.75rem] gap-2 px-1 text-sm font-semibold text-muted-foreground">
                  <span>Option</span>
                  <span>In stock</span>
                </div>
                {variants.map((v, i) => (
                  <div key={v.key} className="grid grid-cols-[1fr_6.5rem_2.75rem] items-center gap-2">
                    <Input
                      aria-label={`Option ${i + 1} name`}
                      placeholder={i === 0 ? "Size 42" : "Size 43"}
                      maxLength={40}
                      value={v.label}
                      onChange={(e) => setVariants((vs) => vs.map((x) => (x.key === v.key ? { ...x, label: e.target.value } : x)))}
                    />
                    <Input
                      aria-label={`Option ${i + 1} stock`}
                      inputMode="numeric"
                      placeholder="0"
                      className="tabular"
                      value={v.stock}
                      onChange={(e) =>
                        setVariants((vs) =>
                          vs.map((x) => (x.key === v.key ? { ...x, stock: e.target.value.replace(/\D/g, "").slice(0, 6) } : x)),
                        )
                      }
                    />
                    <button
                      type="button"
                      aria-label={`Remove option ${i + 1}`}
                      disabled={variants.length === 1}
                      onClick={() => setVariants((vs) => vs.filter((x) => x.key !== v.key))}
                      className="grid size-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted disabled:opacity-30"
                    >
                      <Trash2 className="size-5" aria-hidden />
                    </button>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setVariants((vs) => [...vs, { key: crypto.randomUUID(), label: "", stock: "" }])}
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-link"
                  >
                    <Plus className="size-4" aria-hidden />
                    Add option
                  </button>
                  <span className="tabular text-sm text-muted-foreground">{total} in stock in total</span>
                </div>
                <FieldError>{state.fields?.variants}</FieldError>
              </motion.div>
            ) : (
              <motion.div key="stock" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
                <Field>
                  <Label htmlFor="stock">How many do you have?</Label>
                  <Input
                    id="stock"
                    name="stock"
                    inputMode="numeric"
                    placeholder="0"
                    className="tabular"
                    defaultValue={product && !product.variants.length ? product.stock : undefined}
                    onChange={(e) => (e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6))}
                    aria-invalid={Boolean(state.fields?.stock) || undefined}
                  />
                  <Hint>Stock goes down by itself when an order is paid.</Hint>
                  <FieldError>{state.fields?.stock}</FieldError>
                </Field>
              </motion.div>
            )}
          </AnimatePresence>
        </fieldset>

        {product && (
          <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3">
            <span className="flex flex-col">
              <span className="text-base font-semibold">Hide from my store</span>
              <span className="text-sm text-muted-foreground">Buyers won&apos;t see it. Old orders stay as they are.</span>
            </span>
            <Switch checked={hidden} onChange={setHidden} label="Hide from my store" />
          </label>
        )}
        </div>
      </div>

      {/* Follows the form: stuck to the bottom of the screen while it scrolls. */}
      <div className="sticky bottom-0 z-30 mt-auto border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-md flex-col gap-2 px-5 py-3 md:max-w-none md:flex-row md:items-center md:justify-end md:gap-4 md:px-4">
          <FieldError>{state.error}</FieldError>
          <Button type="submit" size="touch" className="w-full md:w-auto md:min-w-44" disabled={saving || uploading}>
            {(saving || uploading) && <Loader2 className="animate-spin" aria-hidden />}
            {uploading ? "Uploading photos…" : product ? "Save changes" : "Add product"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.preventDefault();
        onChange(!checked);
      }}
      className={cn(
        "relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:ring-3 focus-visible:ring-signal/40 focus-visible:outline-none",
        checked ? "bg-ink" : "bg-border",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform",
          checked && "translate-x-5",
        )}
      />
    </button>
  );
}

// 1500000 kobo -> "15000", 1500050 -> "15000.50" for the input.
function formatPlain(kobo: number) {
  const naira = Math.floor(kobo / 100);
  const k = kobo % 100;
  return k ? `${naira}.${String(k).padStart(2, "0")}` : String(naira);
}
