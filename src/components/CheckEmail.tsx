"use client";

import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import FormError from "@/components/FormError";
import { AUTH_EMAIL_STYLE } from "@/config/app";
import { authErrorMessage, cleanCode } from "@/lib/auth";

type Result = { error: { code?: string; status?: number } | null };

/** Shown after we send a sign-up or password-reset email. */
export default function CheckEmail({
  email,
  onCode,
  onResend,
  headingLevel,
  children,
}: {
  email: string;
  /** Checks the code and moves on. Returns a message to show if that fails. */
  onCode: (code: string) => Promise<string | null>;
  onResend: () => Promise<Result>;
  headingLevel?: "h1" | "h2";
  children?: React.ReactNode;
}) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (code.length < 6) {
      setError("Enter the whole code from the email.");
      return;
    }
    setBusy(true);
    const problem = await onCode(code);
    if (problem) {
      setError(problem);
      setBusy(false);
    }
  }

  async function resend() {
    setError(null);
    setResent(false);
    setBusy(true);
    const { error } = await onResend();
    if (error) setError(authErrorMessage(error));
    else setResent(true);
    setBusy(false);
  }

  const usesCode = AUTH_EMAIL_STYLE === "code";
  return (
    <AuthShell
      title="Check your email"
      headingLevel={headingLevel}
      intro={
        <>
          We sent a {usesCode ? "code" : "link"} to{" "}
          <strong className="font-medium wrap-anywhere text-ink">{email}</strong>.
          {!usesCode && " Open it in this same browser."}
        </>
      }
    >
      {usesCode && (
        <form onSubmit={onSubmit} noValidate className="mt-8">
          <label htmlFor="code" className="field-label">
            Code
          </label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            spellCheck={false}
            value={code}
            onChange={(e) => setCode(cleanCode(e.target.value))}
            aria-invalid={Boolean(error)}
            className="field text-2xl tracking-[0.35em] tabular-nums"
          />
          <button disabled={busy} className="btn mt-5 w-full">
            {busy ? "Checking…" : "Continue"}
          </button>
        </form>
      )}
      <FormError>{error}</FormError>
      <p className="mt-6 text-[0.9375rem] text-soft">
        Didn&apos;t get it? Check spam, or{" "}
        <button type="button" onClick={resend} disabled={busy} className="text-link text-ink">
          send it again
        </button>
        .
      </p>
      <p aria-live="polite" className="mt-2 text-sm font-medium">
        {resent && "Sent. It can take a minute to arrive."}
      </p>
      {children}
    </AuthShell>
  );
}
