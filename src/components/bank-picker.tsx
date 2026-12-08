"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn } from "cn";
import type { Bank } from "@/lib/paystack";

// Banks most student sellers use, shown first so most people never search.
const POPULAR = [
  "001", // Test Bank, only present in test mode
  "999992", // OPay
  "50515", // Moniepoint
  "999991", // PalmPay
  "50211", // Kuda
  "058", // GTBank
  "044", // Access
  "057", // Zenith
  "011", // First Bank
  "033", // UBA
];

export function BankPicker({
  banks,
  value,
  onChange,
  invalid,
}: {
  banks: Bank[];
  value: Bank | null;
  onChange: (bank: Bank) => void;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);

  const popular = useMemo(
    () =>
      POPULAR.map((code) => banks.find((b) => b.code === code)).filter(
        (b): b is Bank => Boolean(b),
      ),
    [banks],
  );
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return banks;
    return banks.filter((b) => b.name.toLowerCase().includes(q));
  }, [banks, query]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function close() {
    setOpen(false);
    setQuery("");
    triggerRef.current?.focus();
  }

  function pick(bank: Bank) {
    onChange(bank);
    close();
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        id="bank"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        data-invalid={invalid || undefined}
        className={cn(
          "flex h-12 w-full items-center justify-between rounded-xl border border-border bg-card px-4 text-left text-base outline-none focus-visible:border-ink focus-visible:ring-3 focus-visible:ring-signal/40 data-invalid:border-danger",
          !value && "text-muted-foreground",
        )}
      >
        <span className="truncate">{value ? value.name : "Choose your bank"}</span>
        <ChevronDown className="size-5 shrink-0 text-muted-foreground" aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
            <motion.div
              className="absolute inset-0 bg-ink/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={close}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="bank-title"
              className="relative flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-3xl bg-background pb-[env(safe-area-inset-bottom)] shadow-xl sm:rounded-3xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", duration: 0.35, bounce: 0 }}
            >
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <h2 id="bank-title" className="text-xl font-semibold tracking-[-0.01em]">
                  Choose your bank
                </h2>
                <button
                  type="button"
                  onClick={close}
                  className="-mr-2 grid size-11 place-items-center rounded-full hover:bg-muted"
                  aria-label="Close"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <div className="px-5 pb-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <input
                    autoFocus
                    type="search"
                    placeholder="Search banks"
                    aria-label="Search banks"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border bg-card pr-4 pl-12 text-base outline-none focus-visible:border-ink focus-visible:ring-3 focus-visible:ring-signal/40"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
                {!query && popular.length > 0 && (
                  <BankGroup title="Popular" banks={popular} value={value} onPick={pick} />
                )}
                <BankGroup
                  title={query ? `${results.length} found` : "All banks"}
                  banks={results}
                  value={value}
                  onPick={pick}
                />
                {results.length === 0 && (
                  <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                    No bank matches “{query}”.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function BankGroup({
  title,
  banks,
  value,
  onPick,
}: {
  title: string;
  banks: Bank[];
  value: Bank | null;
  onPick: (b: Bank) => void;
}) {
  if (banks.length === 0) return null;
  return (
    <div className="pb-2">
      <p className="px-3 pt-3 pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </p>
      <ul>
        {banks.map((b) => (
          <li key={`${title}-${b.code}`}>
            <button
              type="button"
              onClick={() => onPick(b)}
              className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-base hover:bg-muted active:bg-muted"
            >
              <span>{b.name}</span>
              {value?.code === b.code && (
                <Check className="size-5 shrink-0 text-paid" aria-label="Selected" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
