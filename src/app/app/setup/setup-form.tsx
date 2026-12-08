"use client";

import { useActionState, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BadgeCheck, Loader2 } from "lucide-react";
import { cn } from "cn";
import type { Bank } from "@/lib/paystack";
import { slugify } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Field, FieldError, Hint, Input, Label } from "@/components/ui/field";
import { BankPicker } from "@/components/bank-picker";
import { checkAccount, createStore, type SetupState } from "./actions";

type Lookup =
  | { state: "checking"; key: string }
  | { state: "found"; name: string; key: string }
  | { state: "error"; message: string; key: string };

export function SetupForm({
  banks,
  host,
  defaultWhatsapp,
}: {
  banks: Bank[];
  host: string;
  defaultWhatsapp: string;
}) {
  const [state, action, saving] = useActionState<SetupState, FormData>(
    createStore,
    {},
  );
  const [storeName, setStoreName] = useState("");
  const [bank, setBank] = useState<Bank | null>(null);
  const [account, setAccount] = useState("");
  const [result, setResult] = useState<Lookup | null>(null);
  const [confirmedKey, setConfirmedKey] = useState<string | null>(null);
  const [, startLookup] = useTransition();

  // The lookup belongs to one bank + account pair. Change either and the old
  // name (and the seller's tick) no longer applies.
  const key = bank && account.length === 10 ? `${bank.code}:${account}` : null;
  const lookup = result && result.key === key ? result : null;
  const confirmed = Boolean(key) && confirmedKey === key;

  function look(nextBank: Bank | null, nextAccount: string) {
    if (!nextBank || nextAccount.length !== 10) return;
    const k = `${nextBank.code}:${nextAccount}`;
    setResult({ state: "checking", key: k });
    startLookup(async () => {
      const r = await checkAccount(nextBank.code, nextAccount);
      setResult((cur) =>
        cur?.key !== k
          ? cur
          : r.ok
            ? { state: "found", name: r.accountName, key: k }
            : { state: "error", message: r.message, key: k },
      );
    });
  }

  const slug = storeName.trim() ? slugify(storeName) : "your-store";
  const ready = lookup?.state === "found" && confirmed && storeName.trim().length >= 2;

  return (
    <form action={action} className="mt-8 flex flex-col gap-8" noValidate>
      <Section n={1} title="Your store">
        <Field>
          <Label htmlFor="storeName">Store name</Label>
          <Input
            id="storeName"
            name="storeName"
            autoComplete="organization"
            maxLength={60}
            placeholder="Tola's Kicks"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            aria-invalid={Boolean(state.fields?.storeName) || undefined}
          />
          <Hint>
            Your store link:{" "}
            <span className="font-semibold break-all text-foreground">
              {host}/s/{slug}
            </span>
          </Hint>
          <FieldError>{state.fields?.storeName}</FieldError>
        </Field>
      </Section>

      <Section n={2} title="Your WhatsApp">
        <Field>
          <Label htmlFor="whatsapp">WhatsApp number</Label>
          <Input
            id="whatsapp"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0803 123 4567"
            defaultValue={defaultWhatsapp}
            aria-invalid={Boolean(state.fields?.whatsapp) || undefined}
          />
          <Hint>Buyers tap a button on your store to chat with you here.</Hint>
          <FieldError>{state.fields?.whatsapp}</FieldError>
        </Field>
      </Section>

      <Section n={3} title="Where we pay you">
        <Field>
          <Label htmlFor="bank">Bank</Label>
          <BankPicker
            banks={banks}
            value={bank}
            onChange={(b) => {
              setBank(b);
              look(b, account);
            }}
            invalid={Boolean(state.fields?.bank)}
          />
          <input type="hidden" name="bankCode" value={bank?.code ?? ""} />
        </Field>
        <Field>
          <Label htmlFor="accountNumber">Account number</Label>
          <Input
            id="accountNumber"
            name="accountNumber"
            inputMode="numeric"
            autoComplete="off"
            pattern="[0-9]*"
            maxLength={10}
            placeholder="10 digits"
            className="tabular tracking-wider"
            value={account}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 10);
              setAccount(v);
              if (v !== account) look(bank, v);
            }}
          />
        </Field>

        <AnimatePresence mode="popLayout" initial={false}>
          {lookup?.state === "checking" && (
            <motion.p
              key="checking"
              role="status"
              className="flex items-center gap-2 text-sm text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Checking the account name…
            </motion.p>
          )}
          {lookup?.state === "error" && (
            <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <FieldError>{lookup.message}</FieldError>
            </motion.div>
          )}
          {lookup?.state === "found" && (
            <motion.label
              key={`found-${lookup.key}`}
              htmlFor="confirmed"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors",
                confirmed ? "border-ink bg-mist" : "border-border bg-card",
              )}
            >
              <input
                id="confirmed"
                name="confirmed"
                type="checkbox"
                value="yes"
                checked={confirmed}
                onChange={(e) => setConfirmedKey(e.target.checked ? key : null)}
                className="mt-1 size-5 shrink-0 accent-ink"
              />
              <span className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">Is this you?</span>
                <span className="text-base font-semibold break-words">
                  {lookup.name}
                  <BadgeCheck className="ml-1.5 inline size-5 align-[-4px] text-paid" aria-hidden />
                </span>
                <span className="text-sm text-muted-foreground">
                  Yes, pay my sales into this account.
                </span>
              </span>
            </motion.label>
          )}
        </AnimatePresence>
        <FieldError>{state.fields?.bank}</FieldError>
      </Section>

      <div className="flex flex-col gap-3">
        <FieldError>{state.error}</FieldError>
        <Button type="submit" size="touch" className="w-full" disabled={!ready || saving}>
          {saving && <Loader2 className="animate-spin" aria-hidden />}
          Create my store
        </Button>
        {!ready && (
          <Hint className="text-center">
            {lookup?.state === "found"
              ? "Tick the box to confirm your account name."
              : "Fill in all three to continue."}
          </Hint>
        )}
      </div>
    </form>
  );
}

function Section({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="mb-4 flex items-center gap-3 text-base font-semibold">
        <span className="tabular grid size-7 place-items-center rounded-full bg-ink text-sm text-paper">
          {n}
        </span>
        {title}
      </legend>
      {children}
    </fieldset>
  );
}
