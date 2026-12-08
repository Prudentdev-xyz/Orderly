"use client";

import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { pay, type PayState } from "./actions";

export function PayForm({ token, total }: { token: string; total: string }) {
  const [state, action, pending] = useActionState<PayState, FormData>(pay.bind(null, token), {});
  return (
    <form action={action} className="flex flex-col gap-3 print:hidden" noValidate>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">
          Email for your receipt <span className="font-normal text-(--s-muted)">(optional)</span>
        </span>
        <input
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="h-12 rounded-xl border border-(--s-text)/15 bg-(--s-bg) px-4 text-base text-(--s-text) outline-none placeholder:text-(--s-muted) focus-visible:border-(--s-button) focus-visible:ring-2 focus-visible:ring-(--s-button)/30"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="flex h-14 items-center justify-center gap-2 rounded-xl bg-(--s-button) px-5 text-base font-semibold text-(--s-button-text) transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Lock className="size-4" aria-hidden />}
        Pay {total}
      </button>
      {state.error && (
        <p role="alert" className="text-sm font-medium">
          {state.error}
        </p>
      )}
      <p className="text-center text-xs text-(--s-muted)">
        Card, bank transfer or USSD, through Paystack. Your order turns Paid only when Paystack confirms the money.
      </p>
    </form>
  );
}
