"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmSheet } from "@/components/confirm-sheet";
import { deleteProduct } from "../../../products-actions";

export function DeleteProduct({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const router = useRouter();

  return (
    <>
      <button
        type="button"
        aria-label="Delete product"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="grid size-11 place-items-center rounded-full text-danger transition-colors hover:bg-muted"
      >
        <Trash2 className="size-5" aria-hidden />
      </button>
      <ConfirmSheet open={open} onClose={() => setOpen(false)} title={`Delete ${name}?`}>
        <p className="text-base text-muted-foreground">
          This removes it and its photos for good. If you might sell it again, hide it instead.
        </p>
        {error && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            size="touch"
            className="w-full bg-danger text-white hover:bg-danger/90"
            disabled={busy}
            onClick={() =>
              start(async () => {
                const r = await deleteProduct(id);
                if (r.ok) router.replace("/app/products");
                else setError(r.message);
              })
            }
          >
            {busy && <Loader2 className="animate-spin" aria-hidden />}
            Delete product
          </Button>
          <Button type="button" size="touch" variant="outline" className="w-full bg-card" onClick={() => setOpen(false)}>
            Keep it
          </Button>
        </div>
      </ConfirmSheet>
    </>
  );
}
