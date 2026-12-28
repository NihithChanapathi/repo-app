"use client";

import { useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import CheckEmail from "@/components/CheckEmail";
import EmailField, { EMAIL_ERROR } from "@/components/EmailField";
import FormError from "@/components/FormError";
import PasswordField from "@/components/PasswordField";
import { campusForEmail } from "@/config/app";
import { authErrorMessage } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { useSessionRedirect } from "@/lib/use-session-redirect";

export default function LoginForm({ next, linkFailed }: { next: string; linkFailed: boolean }) {
  const goTo = useSessionRedirect();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [step, setStep] = useState<"form" | "sending" | "confirm">("form");
  const address = email.trim().toLowerCase();

  const resend = () =>
    createClient().auth.resend({
      type: "signup",
      email: address,
      options: {
        emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent("/update-password?welcome=1")}`,
      },
    });

  // Typing in a field clears its error.
  const edit = (field: keyof typeof errors, set: (value: string) => void) => (value: string) => {
    set(value);
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const found = {
      email: campusForEmail(email) ? undefined : EMAIL_ERROR,
      password: password ? undefined : "Enter your password.",
    };
    setErrors(found);
    const firstBad = (["email", "password"] as const).find((k) => found[k]);
    if (firstBad) {
      form.querySelector<HTMLInputElement>(`#${firstBad}`)?.focus();
      return;
    }

    setStep("sending");
    const { error } = await createClient().auth.signInWithPassword({ email: address, password });
    if (!error) {
      goTo(next);
      return;
    }
    if (error.code === "email_not_confirmed") {
      const { error: sendError } = await resend();
      if (!sendError) {
        setStep("confirm");
        return;
      }
      setErrors({ form: authErrorMessage(sendError) });
    } else {
      setErrors({ form: authErrorMessage(error) });
    }
    setStep("form");
  }

  if (step === "confirm") {
    return (
      <CheckEmail
        email={address}
        onCode={async (code) => {
          const { error } = await createClient().auth.verifyOtp({ email: address, token: code, type: "email" });
          if (error) return authErrorMessage(error);
          goTo("/update-password?welcome=1");
          return null;
        }}
        onResend={resend}
      />
    );
  }

  return (
    <AuthShell title="Sign in">
      {linkFailed && (
        <p className="mt-5 rounded-sm bg-clay p-4 text-[0.9375rem]">
          We couldn&apos;t finish with that link. It may have expired or been opened in a different
          browser. Reset your password to continue.
        </p>
      )}
      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
        <EmailField value={email} onChange={edit("email", setEmail)} error={errors.email} />
        <PasswordField value={password} onChange={edit("password", setPassword)} error={errors.password} />
        <FormError>{errors.form}</FormError>
        <button disabled={step === "sending"} className="btn mt-2 w-full">
          {step === "sending" ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="mt-6 text-[0.9375rem]">
        <Link href="/reset-password" className="text-link">
          Reset your password
        </Link>
      </p>
      <p className="mt-3 text-[0.9375rem] text-soft">
        New here?{" "}
        <Link href={`/signup?next=${encodeURIComponent(next)}`} className="text-link text-ink">
          Create account
        </Link>
      </p>
    </AuthShell>
  );
}
