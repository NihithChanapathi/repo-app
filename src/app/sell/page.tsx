import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SellForm from "./SellForm";

export const metadata: Metadata = { title: "Post a listing" };

export default async function SellPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/sell");
  const { data: profile } = await supabase
    .from("profiles")
    .select("campus_id, campus:campuses(name)")
    .eq("id", user.id)
    .single();
  if (!profile) redirect("/login");

  const campus = profile.campus as unknown as { name: string } | null;

  return (
    <div className="mx-auto w-full max-w-xl">
      <h1 className="text-[2rem] leading-tight font-medium sm:text-[2.375rem]">Post a listing</h1>
      {campus && (
        <p className="mt-3 text-soft">
          It goes up under {campus.name}. Students at other schools can find it too.
        </p>
      )}
      <SellForm userId={user.id} campusId={profile.campus_id} />
    </div>
  );
}
