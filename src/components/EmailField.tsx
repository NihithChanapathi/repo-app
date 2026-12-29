"use client";

import { useEffect, useState } from "react";
import FormError from "@/components/FormError";
import { schoolDomain } from "@/config/app";
import { findSchoolByEmail } from "@/lib/schools";

export const EMAIL_ERROR = "Use your school email. It has to end in .edu.";

/** School email field that shows the school's name once the address is recognized. */
export default function EmailField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
}) {
  const domain = schoolDomain(value);
  const [found, setFound] = useState<{ domain: string; name: string } | null>(null);

  useEffect(() => {
    if (!domain) return;
    let stale = false;
    // Wait until typing pauses before looking it up.
    const timer = setTimeout(async () => {
      const school = await findSchoolByEmail(`x@${domain}`);
      if (!stale && school) setFound({ domain, name: school.name });
    }, 250);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [domain]);

  return (
    <div>
      <label htmlFor="email" className="field-label">
        School email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="you@school.edu"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "email-error" : "email-school"}
        className="field"
      />
      {error ? (
        <FormError id="email-error">{error}</FormError>
      ) : (
        <p id="email-school" aria-live="polite" className="mt-2 min-h-5 text-sm font-medium text-accent">
          {found && found.domain === domain ? found.name : null}
        </p>
      )}
    </div>
  );
}
