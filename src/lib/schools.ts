import { schoolDomain } from "@/config/app";
import { createClient } from "@/lib/supabase/client";

export type School = { id: string; name: string };

/** Every domain a school could be listed under: "cs.duke.edu" gives "cs.duke.edu" and "duke.edu". */
export function domainCandidates(domain: string): string[] {
  const parts = domain.split(".");
  return parts.slice(0, -1).map((_, i) => parts.slice(i).join("."));
}

/** Finds the school for an email address. Only the part after the @ is sent. */
export async function findSchoolByEmail(email: string): Promise<School | null> {
  const domain = schoolDomain(email);
  if (!domain) return null;
  const { data } = await createClient()
    .from("campuses")
    .select("id, name, email_domain")
    .in("email_domain", domainCandidates(domain));
  // The longest match is the most specific, the same rule the database uses at sign-up.
  return data?.sort((a, b) => b.email_domain.length - a.email_domain.length)[0] ?? null;
}

/** Turns what someone typed into a safe search pattern. "_" matches any one character. */
export function searchPattern(typed: string): string {
  return typed.trim().replace(/\s+/g, " ").replace(/[^\p{L}\p{N} ]/gu, "_");
}

/** Schools whose name contains the text, or whose web address starts with it. */
export async function searchSchools(typed: string): Promise<School[]> {
  const p = searchPattern(typed);
  const { data } = await createClient()
    .from("campuses")
    .select("id, name")
    .or(`name.ilike.%${p}%,email_domain.ilike.${p}%`)
    .order("name")
    .limit(20);
  return data ?? [];
}
