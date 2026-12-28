import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CAMPUSES } from "@/config/app";
import { createClient } from "@/lib/supabase/server";
import ProfileForm from "./ProfileForm";

export const metadata: Metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/profile");

  const { data: profile } = await supabase
    .from("profiles")
    .select("campus_id, display_name")
    .eq("id", user.id)
    .single();
  if (!profile) redirect("/login?next=/profile");

  const campus = CAMPUSES.find((c) => c.id === profile.campus_id)?.name ?? profile.campus_id;

  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-2xl font-bold">Your profile</h1>
      <dl className="mt-6 space-y-3 rounded-xl border border-neutral-200 bg-white p-4 text-sm">
        <div>
          <dt className="text-neutral-500">Email</dt>
          <dd className="font-medium break-all">{user.email}</dd>
        </div>
        <div>
          <dt className="text-neutral-500">Campus</dt>
          <dd className="font-medium">{campus}</dd>
        </div>
      </dl>
      <ProfileForm displayName={profile.display_name} />
    </div>
  );
}
