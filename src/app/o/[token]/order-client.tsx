"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Printer } from "lucide-react";

// Back from Paystack but not confirmed yet: check again every few seconds
// for two minutes, then stop.
export function WatchPayment() {
  const router = useRouter();
  const [done, setDone] = useState(false);
  useEffect(() => {
    const started = Date.now();
    const id = setInterval(() => {
      if (Date.now() - started > 120_000) {
        clearInterval(id);
        setDone(true);
        return;
      }
      router.refresh();
    }, 4000);
    return () => clearInterval(id);
  }, [router]);
  return (
    <p className="flex items-center gap-2 text-sm text-(--s-muted) print:hidden" aria-live="polite">
      {done ? (
        "Still waiting for Paystack. If you paid, refresh this page in a minute."
      ) : (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Confirming your payment with Paystack…
        </>
      )}
    </p>
  );
}

// Receipt: print or save as PDF from the browser's print dialog.
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="flex h-12 items-center justify-center gap-2 rounded-xl border border-(--s-text)/15 text-base font-semibold transition-colors hover:bg-(--s-text)/6 print:hidden"
    >
      <Printer className="size-5" aria-hidden />
      Print or save as PDF
    </button>
  );
}
