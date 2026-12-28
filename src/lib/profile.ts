export const DISPLAY_NAME_MAX = 50;

export type DisplayNameResult = { ok: true; value: string } | { ok: false; error: string };

/**
 * Trims a display name and checks it is 1-50 characters, matching the
 * `profiles_display_name_length` check constraint in the database.
 */
export function validateDisplayName(raw: unknown): DisplayNameResult {
  const value = typeof raw === "string" ? raw.trim() : "";
  // Count characters the way Postgres char_length does (an emoji counts as 1).
  const length = [...value].length;
  if (length === 0) return { ok: false, error: "Enter a display name." };
  if (length > DISPLAY_NAME_MAX) {
    return { ok: false, error: `Keep it to ${DISPLAY_NAME_MAX} characters or fewer.` };
  }
  return { ok: true, value };
}
