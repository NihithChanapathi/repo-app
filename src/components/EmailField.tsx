import FormError from "@/components/FormError";
import { campusForEmail } from "@/config/app";

export const EMAIL_ERROR = "Use an email ending in ncsu.edu, unc.edu or duke.edu.";

/** School email field that shows the matching campus as soon as the address is recognized. */
export default function EmailField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
}) {
  const campus = campusForEmail(value);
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
        placeholder="you@ncsu.edu"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "email-error" : "email-campus"}
        className="field"
      />
      {error ? (
        <FormError id="email-error">{error}</FormError>
      ) : (
        <p id="email-campus" aria-live="polite" className="mt-2 min-h-5 text-sm font-medium text-accent">
          {campus?.name}
        </p>
      )}
    </div>
  );
}
