import FormError from "@/components/FormError";
import { DISPLAY_NAME_MAX } from "@/lib/profile";

export default function NameField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor="name" className="field-label">
        Name
      </label>
      <input
        id="name"
        name="name"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={DISPLAY_NAME_MAX}
        autoComplete="name"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "name-error" : "name-hint"}
        className="field"
      />
      {error ? (
        <FormError id="name-error">{error}</FormError>
      ) : (
        <p id="name-hint" className="mt-2 text-sm text-soft">
          Other students see this on your listings.
        </p>
      )}
    </div>
  );
}
