import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import UpdatePasswordForm from "./UpdatePasswordForm";

export const metadata: Metadata = { title: "Choose a password" };

// Reached from a sign-up or reset email, or from the profile page. Needs a signed-in student.
export default async function UpdatePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/reset-password");
  return <UpdatePasswordForm userId={user.id} email={user.email ?? ""} welcome={Boolean(welcome)} />;
}
