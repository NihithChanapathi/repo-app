"use client";

import { useState } from "react";
import FormError from "@/components/FormError";
import { PASSWORD_MIN } from "@/lib/auth";

export default function PasswordField({
  value,
  onChange,
  error,
  label = "Password",
  isNew = false,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  label?: string;
  /** True when choosing a password: shows the length rule and lets password managers suggest one. */
  isNew?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const missing = PASSWORD_MIN - value.length;
  const hint =
    value === ""
      ? `At least ${PASSWORD_MIN} characters.`
      : missing > 0
        ? `${missing} more character${missing === 1 ? "" : "s"} needed.`
        : "Long enough.";

  return (
    <div>
      <label htmlFor="password" className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={isNew ? "new-password" : "current-password"}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "password-error" : isNew ? "password-hint" : undefined}
          className="field pr-18"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 px-3.5 text-[0.9375rem] font-medium"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {error ? (
        <FormError id="password-error">{error}</FormError>
      ) : (
        isNew && (
          <p id="password-hint" className="mt-2 text-sm text-soft">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
