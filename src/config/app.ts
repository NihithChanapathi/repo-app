// One place to rename the product or change the categories. Schools live in the database
// (public.campuses), because any school with a .edu address can join.
export const APP_NAME = "Repo";
export const APP_TAGLINE =
  "The student marketplace for dorm gear, game-day passes, tickets and subleases.";

export const CATEGORIES = [
  { id: "dorm", label: "Dorm essentials" },
  { id: "clothes", label: "Clothes" },
  { id: "parking", label: "Parking passes" },
  { id: "tickets", label: "Tickets" },
  { id: "sublease", label: "Subleases" },
  { id: "other", label: "Other" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryLabel(id: string) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

/** The part after the @ if it's a .edu address, or null. The database checks this again at sign-up. */
export function schoolDomain(email: string): string | null {
  const [name, domain, ...extra] = email.trim().toLowerCase().split("@");
  if (!name || !domain || extra.length > 0) return null;
  return /^([a-z0-9-]+\.)+edu$/.test(domain) ? domain : null;
}

export const MAX_PHOTOS = 4;

/**
 * What the sign-up and password-reset emails contain.
 * "link": Supabase's default emails. "code": emails with a short code to type in.
 * Switch to "code" only after changing the email templates (docs/AUTH_EMAILS.md).
 */
export const AUTH_EMAIL_STYLE = "link" as "link" | "code";

/** Colors for places that can't read CSS. Keep in step with src/app/globals.css. */
export const BRAND_COLORS = {
  paper: "#ebe5da",
  ink: "#2a211c",
  soft: "#564e48",
  accent: "#78322a",
} as const;
