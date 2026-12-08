"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { ConfirmSheet } from "@/components/confirm-sheet";
import {
  addCategory,
  deleteCategory,
  renameCategory,
  reorderCategories,
  type CategoryResult,
} from "../../../products-actions";

type Cat = { id: string; name: string; count: number };

export function CategoryList({ initial }: { initial: Cat[] }) {
  const [cats, setCats] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [confirm, setConfirm] = useState<Cat | null>(null);
  const [busy, start] = useTransition();
  const router = useRouter();

  // Run a change on the server; undo the on-screen change if it fails.
  function run(change: () => Promise<CategoryResult>, undo?: () => void) {
    setError(null);
    start(async () => {
      const r = await change();
      if (!r.ok) {
        undo?.();
        setError(r.message);
      } else {
        router.refresh();
      }
    });
  }

  function move(index: number, by: -1 | 1) {
    const next = [...cats];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    const before = cats;
    setCats(next);
    run(() => reorderCategories(next.map((c) => c.id)), () => setCats(before));
  }

  return (
    <div className="flex flex-col gap-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const name = newName.trim();
          if (!name) return;
          run(async () => {
            const r = await addCategory(name);
            if (r.ok) setNewName("");
            return r;
          });
        }}
      >
        <Input
          aria-label="New category name"
          placeholder="Like Sneakers"
          maxLength={40}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <Button type="submit" size="touch" className="shrink-0" disabled={busy || !newName.trim()}>
          <Plus aria-hidden />
          Add
        </Button>
      </form>

      {error && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {error}
        </p>
      )}

      {cats.length === 0 ? (
        <p className="rounded-2xl bg-mist px-4 py-5 text-center text-base">
          No categories yet. Add one above, like <strong>Sneakers</strong> or <strong>Bags</strong>.
        </p>
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
          {cats.map((c, i) => (
            <li key={c.id} className="flex min-h-16 items-center gap-1 py-2 pr-1 pl-4">
              {editing?.id === c.id ? (
                <form
                  className="flex flex-1 items-center gap-1"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const name = editing.name.trim();
                    if (!name || name === c.name) return setEditing(null);
                    const before = cats;
                    setCats(cats.map((x) => (x.id === c.id ? { ...x, name } : x)));
                    setEditing(null);
                    run(() => renameCategory(c.id, name), () => setCats(before));
                  }}
                >
                  <Input
                    autoFocus
                    aria-label={`Rename ${c.name}`}
                    maxLength={40}
                    value={editing.name}
                    onChange={(e) => setEditing({ id: c.id, name: e.target.value })}
                    className="h-11"
                  />
                  <IconButton label="Save name" type="submit">
                    <Check className="size-5 text-paid" aria-hidden />
                  </IconButton>
                  <IconButton label="Cancel" onClick={() => setEditing(null)}>
                    <X className="size-5" aria-hidden />
                  </IconButton>
                </form>
              ) : (
                <>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-semibold">{c.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {c.count === 1 ? "1 product" : `${c.count} products`}
                    </span>
                  </span>
                  <IconButton label={`Move ${c.name} up`} disabled={i === 0 || busy} onClick={() => move(i, -1)}>
                    <ArrowUp className="size-5" aria-hidden />
                  </IconButton>
                  <IconButton label={`Move ${c.name} down`} disabled={i === cats.length - 1 || busy} onClick={() => move(i, 1)}>
                    <ArrowDown className="size-5" aria-hidden />
                  </IconButton>
                  <IconButton label={`Rename ${c.name}`} onClick={() => setEditing({ id: c.id, name: c.name })}>
                    <Pencil className="size-5" aria-hidden />
                  </IconButton>
                  <IconButton label={`Delete ${c.name}`} onClick={() => setConfirm(c)}>
                    <Trash2 className="size-5 text-danger" aria-hidden />
                  </IconButton>
                </>
              )}
            </li>
          ))}
        </ol>
      )}

      {busy && (
        <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden /> Saving…
        </p>
      )}

      <ConfirmSheet open={Boolean(confirm)} onClose={() => setConfirm(null)} title={`Delete ${confirm?.name ?? ""}?`}>
        <p className="text-base text-muted-foreground">
          {confirm?.count
            ? `Its ${confirm.count === 1 ? "product stays" : `${confirm.count} products stay`} in your store, just without a category.`
            : "It has no products, so nothing else changes."}
        </p>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            size="touch"
            className="w-full bg-danger text-white hover:bg-danger/90"
            onClick={() => {
              const c = confirm!;
              const before = cats;
              setCats(cats.filter((x) => x.id !== c.id));
              setConfirm(null);
              run(() => deleteCategory(c.id), () => setCats(before));
            }}
          >
            Delete category
          </Button>
          <Button type="button" size="touch" variant="outline" className="w-full bg-card" onClick={() => setConfirm(null)}>
            Keep it
          </Button>
        </div>
      </ConfirmSheet>
    </div>
  );
}

function IconButton({
  label,
  children,
  type = "button",
  ...props
}: {
  label: string;
  children: React.ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      aria-label={label}
      className="grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-muted active:bg-muted disabled:opacity-30"
      {...props}
    >
      {children}
    </button>
  );
}
