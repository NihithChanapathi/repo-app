import type { SupabaseClient } from "@supabase/supabase-js";
import { authErrorMessage } from "@/lib/auth";

/** Saves the name on the student's own profile. RLS limits the update to the signed-in user's row. */
export async function saveDisplayName(supabase: SupabaseClient, userId: string, name: string): Promise<boolean> {
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: name })
    .eq("id", userId)
    .select("id")
    .single();
  return !error;
}

/**
 * Confirms a new account with the code from the email, then saves the password and name.
 * Returns a message to show if the code is wrong, or needsSetup if the account is confirmed but
 * something still has to be saved on /update-password?welcome=1.
 *
 * Both are saved after the code is accepted, never taken from the original sign-up: someone else
 * could have signed up with this address first. The database clears the earlier password too
 * (see the clear_unproven_passwords migration).
 */
export async function confirmSignupCode(
  supabase: SupabaseClient,
  { email, code, password, name }: { email: string; code: string; password: string; name: string },
): Promise<{ problem?: string; needsSetup?: boolean }> {
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error) return { problem: authErrorMessage(error) };
  if (!data.user) return { needsSetup: true };

  const { error: passwordError } = await supabase.auth.updateUser({ password });
  const nameSaved = await saveDisplayName(supabase, data.user.id, name);
  const passwordSaved = !passwordError || passwordError.code === "same_password";
  return { needsSetup: !passwordSaved || !nameSaved };
}
