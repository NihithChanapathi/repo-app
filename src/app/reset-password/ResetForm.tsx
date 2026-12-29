"use client";

import { useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import CheckEmail from "@/components/CheckEmail";
import EmailField, { EMAIL_ERROR } from "@/components/EmailField";
import FormError from "@/components/FormError";
import { AUTH_EMAIL_STYLE, campusForEmail } from "@/config/app";
import { authErrorMessage } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { useSessionRedirect } from "@/lib/use-session-redirect";

export default function ResetForm() {
  const goTo = useSessionRedirect();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "sending" | "sent">("form");
  const address = email.trim().toLowerCase();

  const send = () =>
    createClient().auth.resetPasswordForEmail(address, {
      redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent("/update-password")}`,
    });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError(null);
    if (!campusForEmail(email)) {
      setEmailError(EMAIL_ERROR);
      form.querySelector<HTMLInputElement>("#email")?.focus();
      return;
    }
    setEmailError(null);
    setStep("sending");
    const { error } = await send();
    if (error) {
      setError(authErrorMessage(error));
      setStep("form");
    } else {
      setStep("sent");
    }
  }

  if (step === "sent") {
    return (
      <CheckEmail
        email={address}
        onCode={async (code) => {
          const { error } = await createClient().auth.verifyOtp({
            email: address,
            token: code,
            type: "recovery",
          });
          if (error) return authErrorMessage(error);
          goTo("/update-password");
          return null;
        }}
        onResend={send}
      >
        <p className="mt-6 text-[0.9375rem] text-soft">
          We only send this if the address has an account.{" "}
          <Link href="/signup" className="text-link text-ink">
            Create account
          </Link>
        </p>
      </CheckEmail>
    );
  }

  return (
    <AuthShell
      title="Reset your password"
      intro={`We’ll email you a ${AUTH_EMAIL_STYLE} so you can choose a new one.`}
    >
      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
        <EmailField
          value={email}
          onChange={(value) => {
            setEmail(value);
            setEmailError(null);
          }}
          error={emailError}
        />
        <FormError>{error}</FormError>
        <button disabled={step === "sending"} className="btn w-full">
          {step === "sending" ? "Sending…" : "Send reset email"}
        </button>
      </form>
      <p className="mt-6 text-[0.9375rem]">
        <Link href="/login" className="text-link">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
