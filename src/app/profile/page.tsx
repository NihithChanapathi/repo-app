import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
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
    <div className="mx-auto w-full max-w-[25rem] pt-6 pb-16 sm:pt-10">
      <h1 className="text-[2rem] leading-tight font-medium sm:text-[2.375rem]">Your profile</h1>
      <dl className="mt-6 divide-y divide-line border-y border-line text-[0.9375rem]">
        <div className="flex justify-between gap-6 py-3">
          <dt className="text-soft">Email</dt>
          <dd className="text-right font-medium wrap-anywhere">{user.email}</dd>
        </div>
        <div className="flex justify-between gap-6 py-3">
          <dt className="text-soft">Campus</dt>
          <dd className="font-medium">{campus}</dd>
        </div>
      </dl>
      <ProfileForm displayName={profile.display_name} />
      <div className="mt-10 flex items-center justify-between border-t border-line pt-6 text-[0.9375rem]">
        <Link href="/update-password" className="text-link">
          Change password
        </Link>
        <form action={signOut}>
          <button className="text-link">Sign out</button>
        </form>
      </div>
    </div>
  );
}
