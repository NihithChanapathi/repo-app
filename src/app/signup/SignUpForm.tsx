"use client";

import { useState } from "react";
import Link from "next/link";
import AuthShell from "@/components/AuthShell";
import CheckEmail from "@/components/CheckEmail";
import EmailField, { EMAIL_ERROR } from "@/components/EmailField";
import FormError from "@/components/FormError";
import NameField from "@/components/NameField";
import PasswordField from "@/components/PasswordField";
import { schoolDomain } from "@/config/app";
import { authErrorMessage, passwordProblem } from "@/lib/auth";
import { confirmSignupCode } from "@/lib/finish-signup";
import { validateDisplayName } from "@/lib/profile";
import { createClient } from "@/lib/supabase/client";
import { useSessionRedirect } from "@/lib/use-session-redirect";

type Errors = { name?: string; email?: string; password?: string; form?: string };

export default function SignUpForm({
  next,
  headingLevel,
}: {
  next: string;
  headingLevel?: "h1" | "h2";
}) {
  const goTo = useSessionRedirect();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [step, setStep] = useState<"form" | "sending" | "sent">("form");

  const address = email.trim().toLowerCase();
  // The link confirms the email, then the student sets their name and password on this page.
  const redirectTo = () =>
    `${location.origin}/auth/callback?next=${encodeURIComponent("/update-password?welcome=1")}`;

  // Typing in a field clears its error.
  const edit = (field: keyof typeof errors, set: (value: string) => void) => (value: string) => {
    set(value);
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const checkedName = validateDisplayName(name);
    const found: Errors = {
      name: checkedName.ok ? undefined : checkedName.error,
      email: schoolDomain(email) ? undefined : EMAIL_ERROR,
      password: passwordProblem(password) ?? undefined,
    };
    setErrors(found);
    const firstBad = (["name", "email", "password"] as const).find((k) => found[k]);
    if (firstBad || !checkedName.ok) {
      form.querySelector<HTMLInputElement>(`#${firstBad}`)?.focus();
      return;
    }

    setStep("sending");
    const { data, error } = await createClient().auth.signUp({
      email: address,
      password,
      options: { emailRedirectTo: redirectTo() },
    });
    if (error) {
      setErrors(error.code === "weak_password" ? { password: authErrorMessage(error) } : { form: authErrorMessage(error) });
      setStep("form");
    } else if (data.session) {
      // Only happens if "Confirm email" is turned off in Supabase. Accounts must prove they own
      // the address (that's what makes this students only), so don't carry on signed in.
      await createClient().auth.signOut();
      setErrors({ form: "Sign-up is unavailable right now. Please try again later." });
      setStep("form");
    } else {
      setStep("sent");
    }
  }

  if (step === "sent") {
    return (
      <CheckEmail
        headingLevel={headingLevel}
        email={address}
        onCode={async (code) => {
          const { problem, needsSetup } = await confirmSignupCode(createClient(), {
            email: address,
            code,
            password,
            name: name.trim(),
          });
          if (problem) return problem;
          goTo(needsSetup ? "/update-password?welcome=1" : next);
          return null;
        }}
        onResend={() =>
          createClient().auth.resend({
            type: "signup",
            email: address,
            options: { emailRedirectTo: redirectTo() },
          })
        }
      >
        <p className="mt-6 text-[0.9375rem] text-soft">
          Already have an account with this email? We won&apos;t send another.{" "}
          <Link href="/login" className="text-link text-ink">
            Sign in
          </Link>{" "}
          or{" "}
          <Link href="/reset-password" className="text-link text-ink">
            reset your password
          </Link>
          .
        </p>
      </CheckEmail>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      headingLevel={headingLevel}
      intro="Use your school email. Any address ending in .edu works."
    >
      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
        <NameField value={name} onChange={edit("name", setName)} error={errors.name} />
        <EmailField value={email} onChange={edit("email", setEmail)} error={errors.email} />
        <PasswordField value={password} onChange={edit("password", setPassword)} error={errors.password} isNew />
        <FormError>{errors.form}</FormError>
        <button disabled={step === "sending"} className="btn mt-2 w-full">
          {step === "sending" ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-[0.9375rem] text-soft">
        Already have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="text-link text-ink">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
