/** Longer than Supabase's default minimum of 6. Set the same number in the Supabase dashboard. */
export const PASSWORD_MIN = 10;
// Supabase hashes passwords with bcrypt, which only accepts 72 bytes.
const PASSWORD_MAX_BYTES = 72;

/** Returns what's wrong with a new password, or null if it's fine. */
export function passwordProblem(password: string): string | null {
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) {
    return "That password is too long. Use 72 characters or fewer.";
  }
  return null;
}

/** Keeps only the digits, so a code pasted as "123 456" still works. */
export function cleanCode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 10);
}

/**
 * Where to go after signing in. Only paths on this site are allowed; anything else becomes "/".
 * Without this, a link like /login?next=https://evil.example could send students to a fake site.
 */
export function safeNextPath(raw: unknown): string {
  if (typeof raw !== "string" || !raw.startsWith("/")) return "/";
  const base = "https://repo.invalid";
  try {
    // Parse it the way a browser would: it treats "/\evil.example" and "//evil.example" as other sites.
    const url = new URL(raw, base);
    if (url.origin !== base) return "/";
    const path = url.pathname + url.search + url.hash;
    return path.startsWith("//") ? "/" : path;
  } catch {
    return "/";
  }
}

const MESSAGES: Record<string, string> = {
  invalid_credentials: "That email and password don't match. Try again or reset your password.",
  otp_expired: "That code is wrong or has expired. Check it, or send a new email.",
  over_email_send_rate_limit: "Too many emails were sent recently. Wait a few minutes, then try again.",
  over_request_rate_limit: "Too many tries. Wait a few minutes, then try again.",
  weak_password: "That password is too easy to guess. Choose a longer or less common one.",
  same_password: "That's already your password. Choose a different one.",
  email_address_not_authorized: "We can't send email to that address yet. Try again after launch.",
  signup_disabled: "New accounts are closed right now.",
};

/** Turns a Supabase auth error into something a student can act on. */
export function authErrorMessage(error: { code?: string; status?: number }): string {
  if (error.code && Object.hasOwn(MESSAGES, error.code)) return MESSAGES[error.code];
  if (error.status === 429) return MESSAGES.over_request_rate_limit;
  return "Something went wrong. Check your connection and try again.";
}
