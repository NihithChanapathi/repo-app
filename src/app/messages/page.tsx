/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { timeAgo } from "@/lib/format";
import { resolveImageUrls, signListingImages } from "@/lib/listing-images";

export const metadata: Metadata = { title: "Messages" };

type Row = {
  id: string;
  buyer_id: string;
  created_at: string;
  listing: { title: string; images: string[] } | null;
  buyer: { display_name: string } | null;
  seller: { display_name: string } | null;
};

export default async function MessagesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/messages");

  const { data } = await supabase
    .from("conversations")
    .select(
      "id, buyer_id, created_at, listing:listings(title, images), buyer:profiles!conversations_buyer_id_fkey(display_name), seller:profiles!conversations_seller_id_fkey(display_name)",
    )
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as unknown as Row[];
  // Only the first photo is shown as a thumbnail, so only sign those.
  const firstPhotos = rows.map((c) => c.listing?.images?.slice(0, 1) ?? []);
  const signed = await signListingImages(supabase, firstPhotos);

  return (
    <div className="mx-auto w-full max-w-xl">
      <h1 className="text-[2rem] leading-tight display sm:text-[2.375rem]">Messages</h1>
      {rows.length === 0 ? (
        <p className="mt-4 text-soft">
          No conversations yet. Open a listing and tap “Message seller”.
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {rows.map((c) => {
            const other = c.buyer_id === user.id ? c.seller : c.buyer;
            const thumb = resolveImageUrls(c.listing?.images?.slice(0, 1), signed)[0];
            return (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} transitionTypes={["nav-forward"]} className="group flex items-center gap-4 py-4">
                  <div className="h-14 w-14 shrink-0 overflow-hidden bg-fill">
                    {thumb && (
                      <img src={thumb} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium underline-offset-4 group-hover:underline">{c.listing?.title ?? "Listing unavailable"}</div>
                    <div className="truncate text-sm text-soft">{other?.display_name ?? "Student"}</div>
                  </div>
                  <div className="shrink-0 text-sm text-soft">{timeAgo(c.created_at)}</div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
