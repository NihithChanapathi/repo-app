"use client";

import { useState } from "react";
import AuthShell from "@/components/AuthShell";
import FormError from "@/components/FormError";
import NameField from "@/components/NameField";
import PasswordField from "@/components/PasswordField";
import { authErrorMessage, passwordProblem } from "@/lib/auth";
import { saveDisplayName } from "@/lib/finish-signup";
import { validateDisplayName } from "@/lib/profile";
import { createClient } from "@/lib/supabase/client";
import { useSessionRedirect } from "@/lib/use-session-redirect";

type Props = { userId: string; email: string; welcome: boolean };

export default function UpdatePasswordForm({ userId, email, welcome }: Props) {
  const goTo = useSessionRedirect();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  // Typing in a field clears its error.
  const edit = (field: keyof typeof errors, set: (value: string) => void) => (value: string) => {
    set(value);
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const checkedName = validateDisplayName(name);
    const found = {
      name: !welcome || checkedName.ok ? undefined : checkedName.error,
      password: passwordProblem(password) ?? undefined,
    };
    setErrors(found);
    const firstBad = (["name", "password"] as const).find((k) => found[k]);
    if (firstBad) {
      form.querySelector<HTMLInputElement>(`#${firstBad}`)?.focus();
      return;
    }

    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    // While finishing sign-up, "that's already your password" just means it's saved.
    if (error && !(welcome && error.code === "same_password")) {
      setErrors({ password: authErrorMessage(error) });
      setBusy(false);
      return;
    }
    if (welcome && checkedName.ok && !(await saveDisplayName(supabase, userId, checkedName.value))) {
      setErrors({ form: "Your password is saved, but your name isn't. Try again." });
      setBusy(false);
      return;
    }
    goTo("/");
  }

  return (
    <AuthShell
      title={welcome ? "Finish your account" : "Choose a new password"}
      intro={
        welcome
          ? "Your email is confirmed. Set your name and password to start using Repo."
          : "You’ll use it with your school email to sign in."
      }
    >
      <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
        {/* Tells password managers which account this password belongs to. */}
        <input type="email" name="email" value={email} autoComplete="username" readOnly hidden />
        {welcome && <NameField value={name} onChange={edit("name", setName)} error={errors.name} />}
        <PasswordField value={password} onChange={edit("password", setPassword)} error={errors.password} isNew />
        <FormError>{errors.form}</FormError>
        <button disabled={busy} className="btn mt-2 w-full">
          {busy ? "Saving…" : welcome ? "Start using Repo" : "Save password"}
        </button>
      </form>
    </AuthShell>
  );
}
