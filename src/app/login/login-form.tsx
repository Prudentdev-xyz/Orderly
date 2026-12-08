"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Field, FieldError, Hint, Input, Label } from "@/components/ui/field";

type Step = { kind: "start" } | { kind: "code"; email: string };

const RESEND_SECONDS = 60;

export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [step, setStep] = useState<Step>({ kind: "start" });
  const [error, setError] = useState<string | null>(
    params.get("error") ? "That sign-in didn't work. Please try again." : null,
  );

  return (
    <div className="mt-8">
      <AnimatePresence mode="wait" initial={false}>
        {step.kind === "start" ? (
          <motion.div
            key="start"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
          >
            <StartStep
              next={next}
              error={error}
              setError={setError}
              onCodeSent={(email) => {
                setError(null);
                setStep({ kind: "code", email });
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="code"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
          >
            <CodeStep
              email={step.email}
              next={next}
              onBack={() => {
                setError(null);
                setStep({ kind: "start" });
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StartStep({
  next,
  error,
  setError,
  onCodeSent,
}: {
  next: string;
  error: string | null;
  setError: (e: string | null) => void;
  onCodeSent: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState<"google" | "email" | null>(null);

  async function google() {
    setBusy("google");
    setError(null);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl(next) },
    });
    // On success the browser is already leaving for Google.
    if (error) {
      setBusy(null);
      setError("Google sign-in isn't available right now. Use your email.");
    }
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a full email address, like tola@gmail.com.");
      return;
    }
    setBusy("email");
    setError(null);
    const { error } = await createClient().auth.signInWithOtp({
      email: value,
      options: { shouldCreateUser: true, emailRedirectTo: callbackUrl(next) },
    });
    setBusy(null);
    if (error) {
      setError(
        error.status === 429
          ? "Too many codes sent. Wait a minute, or use Google."
          : "We couldn't send the code. Check the email and try again.",
      );
      return;
    }
    onCodeSent(value);
  }

  return (
    <div className="flex flex-col gap-6">
      <Button
        type="button"
        variant="outline"
        size="touch"
        className="w-full bg-card"
        onClick={google}
        disabled={busy !== null}
      >
        {busy === "google" ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <GoogleMark />
        )}
        Continue with Google
      </Button>

      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or use your email
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={sendCode} className="flex flex-col gap-4" noValidate>
        <Field>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error ? "login-error" : undefined}
          />
        </Field>
        <div id="login-error">
          <FieldError>{error}</FieldError>
        </div>
        <Button
          type="submit"
          size="touch"
          className="w-full"
          disabled={busy !== null}
        >
          {busy === "email" && <Loader2 className="animate-spin" aria-hidden />}
          Send me a code
        </Button>
      </form>
    </div>
  );
}

function CodeStep({
  email,
  next,
  onBack,
}: {
  email: string;
  next: string;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [wait, setWait] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify(token: string) {
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.verifyOtp({
      email,
      token,
      type: "email",
    });
    if (error) {
      setBusy(false);
      setError(
        error.code === "otp_expired"
          ? "That code has expired or is wrong. Send a new one."
          : "That code didn't work. Check it and try again.",
      );
      return;
    }
    // Full navigation, so the server sees the new session cookie at once.
    window.location.assign(next);
  }

  async function resend() {
    setError(null);
    setNotice(null);
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true, emailRedirectTo: callbackUrl(next) },
    });
    if (error) {
      setError("We couldn't send another code yet. Wait a minute.");
      return;
    }
    setWait(RESEND_SECONDS);
    setNotice("New code sent.");
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-lg font-semibold">Check your email</p>
        <Hint className="mt-1">
          We sent a code to{" "}
          <span className="font-semibold text-foreground">{email}</span>. Type
          it here, or tap the link in the email.
        </Hint>
      </div>

      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.length >= 6) verify(code);
        }}
      >
        <Field>
          <Label htmlFor="code">Code</Label>
          <Input
            id="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={8}
            autoFocus
            placeholder="123456"
            className="tabular text-center text-2xl font-semibold tracking-[0.4em] placeholder:tracking-[0.4em]"
            value={code}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 8);
              setCode(v);
            }}
            aria-invalid={Boolean(error) || undefined}
          />
        </Field>
        <FieldError>{error}</FieldError>
        {notice && !error && (
          <p role="status" className="text-sm font-semibold text-paid">
            {notice}
          </p>
        )}
        <Button
          type="submit"
          size="touch"
          className="w-full"
          disabled={busy || code.length < 6}
        >
          {busy && <Loader2 className="animate-spin" aria-hidden />}
          Sign in
        </Button>
      </form>

      <div className="flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-1 font-semibold text-link"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Different email
        </button>
        {wait > 0 ? (
          <span className="tabular text-muted-foreground">
            Resend in {wait}s
          </span>
        ) : (
          <button
            type="button"
            onClick={resend}
            className="min-h-11 font-semibold text-link"
          >
            Resend code
          </button>
        )}
      </div>
    </div>
  );
}

function callbackUrl(next: string) {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
}

function safeNext(next: string | null) {
  return next && next.startsWith("/app") && !next.startsWith("//") ? next : "/app";
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
      />
    </svg>
  );
}
