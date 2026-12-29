/* eslint-disable @next/next/no-img-element */
import { ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import FormError from "@/components/FormError";
import { categoryLabel } from "@/config/app";
import { formatDate, formatPrice, timeAgo } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { resolveImageUrls, signListingImages } from "@/lib/listing-images";
import { reportListing, setListingStatus, startConversation } from "@/app/actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reported?: string; error?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("listings").select("title").eq("id", id).maybeSingle();
  return { title: data?.title ?? "Listing" };
}

export default async function ListingPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { reported, error } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/listings/${id}`);

  const { data: l } = await supabase
    .from("listings")
    .select("*, seller:profiles(display_name), campus:campuses(name)")
    .eq("id", id)
    .maybeSingle();
  if (!l) notFound();

  const { data: me } = await supabase.from("profiles").select("campus_id").eq("id", user.id).single();
  const otherSchool = me && me.campus_id !== l.campus_id ? l.campus?.name : null;

  const signed = await signListingImages(supabase, [l.images]);
  const images = resolveImageUrls(l.images, signed);

  const statusLabel = l.status === "sold" ? "Sold" : l.status === "removed" ? "Removed" : null;
  const isOwner = l.seller_id === user.id;
  const details: [string, string | null][] = [
    ["School", l.campus?.name ?? null],
    ["Category", categoryLabel(l.category)],
    ["Condition", l.condition],
    ["Pickup", l.location],
    ["Event date", l.event_date ? formatDate(l.event_date) : null],
    [
      "Lease",
      l.lease_start && l.lease_end ? `${formatDate(l.lease_start)} – ${formatDate(l.lease_end)}` : null,
    ],
  ];

  return (
    <div>
      <Link
        href={otherSchool ? `/?campus=${l.campus_id}` : "/"}
        transitionTypes={["nav-back"]}
        className="text-link mb-5 inline-block text-[0.9375rem]"
      >
        {l.campus?.name ? `All listings at ${l.campus.name}` : "All listings"}
      </Link>
      <div className="grid gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-14">
        <div className="space-y-3">
          {/* Same name as the photo on the listing's card, so the browser grows one into the other. */}
          <ViewTransition name={`photo-${l.id}`} share="photo" default="none">
            {images[0] ? (
              <img src={images[0]} alt={l.title} className="w-full bg-fill" />
            ) : (
              <div className="flex aspect-square items-center justify-center bg-fill text-soft">No photo</div>
            )}
          </ViewTransition>
          {images.slice(1).map((src, i) => (
            <img key={src} src={src} alt={`${l.title}, photo ${i + 2}`} className="w-full bg-fill" />
          ))}
        </div>

        <div className="space-y-6">
          <div>
            {statusLabel && (
              <p className="mb-3 inline-block rounded-sm bg-clay px-2.5 py-1 text-sm font-medium">
                {statusLabel}
              </p>
            )}
            <h1 className="text-[2rem] leading-[1.1] display wrap-anywhere sm:text-[2.375rem]">{l.title}</h1>
            <p className="mt-3 text-2xl font-medium tabular-nums">{formatPrice(l.price_cents)}</p>
            <p className="mt-1 text-[0.9375rem] text-soft">
              Posted {timeAgo(l.created_at)} by {l.seller?.display_name ?? "a student"}
            </p>
          </div>

          <dl className="divide-y divide-line border-y border-line text-[0.9375rem]">
            {details
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3">
                  <dt className="text-soft">{k}</dt>
                  <dd className="text-right font-medium wrap-anywhere">{v}</dd>
                </div>
              ))}
          </dl>

          {l.description && <p className="whitespace-pre-wrap wrap-anywhere">{l.description}</p>}

          {error === "chat" && <FormError>Couldn&apos;t start the chat. Try again.</FormError>}
          {error === "status" && (
            <FormError>Couldn&apos;t update this listing. Refresh and try again.</FormError>
          )}

          {isOwner && l.moderator_locked ? (
            <p className="rounded-sm bg-clay p-4 text-[0.9375rem]">
              This listing was removed by moderators and can&apos;t be relisted. Contact us if you
              think this was a mistake.
            </p>
          ) : isOwner ? (
            <div className="flex gap-2">
              {l.status === "active" ? (
                <form action={setListingStatus.bind(null, l.id, "sold")}>
                  <button className="btn">
                    Mark as sold
                  </button>
                </form>
              ) : (
                <form action={setListingStatus.bind(null, l.id, "active")}>
                  <button className="btn">
                    Relist
                  </button>
                </form>
              )}
              <form action={setListingStatus.bind(null, l.id, "removed")}>
                <button className="btn btn-quiet">Delete</button>
              </form>
            </div>
          ) : (
            l.status === "active" && (
              <form action={startConversation.bind(null, l.id)}>
                <button className="btn w-full">
                  Message seller
                </button>
              </form>
            )
          )}

          <div className="rounded-sm bg-leaf p-4 text-sm">
            {otherSchool && `This listing is at ${otherSchool}, not your school. Agree on where to meet before you pay. `}
            Safety: meet in a public campus spot, keep the conversation in the app, and for tickets,
            parking passes or subleases, confirm the official transfer before you pay.
          </div>

          {!isOwner && (
            <details className="text-[0.9375rem]" open={Boolean(reported)}>
              <summary className="text-soft underline-offset-4 hover:underline">Report this listing</summary>
              {reported ? (
                <p className="mt-3 font-medium">Thanks, we&apos;ll take a look.</p>
              ) : (
                <form action={reportListing.bind(null, l.id)} className="mt-3 flex gap-2">
                  <input
                    name="reason"
                    required
                    minLength={3}
                    aria-label="What's wrong with this listing?"
                    placeholder="What's wrong?"
                    className="field min-w-0 flex-1"
                  />
                  <button className="btn btn-quiet">Send report</button>
                </form>
              )}
            </details>
          )}
        </div>
      </div>
    </div>
  );
}
