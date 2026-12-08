"use client";

import { useState, useTransition } from "react";
import { Ban, Loader2, MessageCircle, PackageCheck, Truck } from "lucide-react";
import { whatsappLink } from "@/lib/whatsapp";
import { Button } from "@/components/ui/button";
import { CopyLink } from "@/components/copy-link";
import { ConfirmSheet } from "@/components/confirm-sheet";
import { FieldError } from "@/components/ui/field";
import type { OrderStateName } from "@/components/order-badge";
import { advanceOrder, cancelOrder } from "../../../orders-actions";

export function OrderActions({
  id,
  state,
  link,
  buyerName,
  buyerPhone,
  number,
  total,
  storeName,
}: {
  id: string;
  state: OrderStateName;
  link: string;
  buyerName: string;
  buyerPhone: string;
  number: number;
  total: string;
  storeName: string;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [confirm, setConfirm] = useState(false);
  const first = buyerName.split(" ")[0];

  const run = (fn: () => Promise<{ error?: string }>) =>
    start(async () => {
      const r = await fn();
      setError(r.error);
      setConfirm(false);
    });

  const messages = {
    send: `Hi ${first}, here's your order #${number} from ${storeName}. Total ${total}. Pay securely here: ${link}`,
    remind: `Hi ${first}, a quick reminder about your order #${number} from ${storeName} (${total}). It's held for you for 24 hours. Pay here: ${link}`,
    receipt: `Hi ${first}, thank you! Your payment for order #${number} is confirmed. Your receipt: ${link}`,
    shipped: `Hi ${first}, your order #${number} from ${storeName} is on its way. Details: ${link}`,
  };
  const wa = (text: string) => whatsappLink(buyerPhone, text) ?? "#";

  return (
    <section aria-label="Actions" className="flex flex-col gap-3">
      {state === "unpaid" && (
        <>
          <a href={wa(messages.send)} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1FA855] px-5 text-base font-semibold text-white transition-opacity hover:opacity-90">
            <MessageCircle className="size-5" aria-hidden />
            Send link on WhatsApp
          </a>
          <CopyLink url={link} title={`Order #${number}`} />
          <a href={wa(messages.remind)} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-base font-semibold transition-colors hover:bg-muted">
            Send a reminder
          </a>
          <Button type="button" variant="ghost" size="touch" className="text-danger" onClick={() => setConfirm(true)}>
            <Ban aria-hidden />
            Cancel order
          </Button>
        </>
      )}
      {state === "paid" && (
        <>
          <Button type="button" size="touch" disabled={pending} onClick={() => run(() => advanceOrder(id, "shipped"))}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Truck aria-hidden />}
            Mark as sent
          </Button>
          <a href={wa(messages.receipt)} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-base font-semibold transition-colors hover:bg-muted">
            <MessageCircle className="size-5" aria-hidden />
            Send receipt on WhatsApp
          </a>
        </>
      )}
      {state === "shipped" && (
        <>
          <Button type="button" size="touch" disabled={pending} onClick={() => run(() => advanceOrder(id, "completed"))}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <PackageCheck aria-hidden />}
            Mark as delivered
          </Button>
          <a href={wa(messages.shipped)} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-5 text-base font-semibold transition-colors hover:bg-muted">
            <MessageCircle className="size-5" aria-hidden />
            Tell the buyer it&apos;s on the way
          </a>
        </>
      )}
      {(state === "completed" || state === "expired" || state === "cancelled") && <CopyLink url={link} title={`Order #${number}`} />}
      <FieldError>{error}</FieldError>

      <ConfirmSheet open={confirm} onClose={() => setConfirm(false)} title={`Cancel order #${number}?`}>
        <p className="text-[15px] text-muted-foreground">The payment link stops working and the items go back on sale.</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="touch" className="flex-1" onClick={() => setConfirm(false)}>
            Keep it
          </Button>
          <Button type="button" variant="destructive" size="touch" className="flex-1" disabled={pending} onClick={() => run(() => cancelOrder(id))}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            Cancel order
          </Button>
        </div>
      </ConfirmSheet>
    </section>
  );
}
