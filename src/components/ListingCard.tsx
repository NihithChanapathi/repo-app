/* eslint-disable @next/next/no-img-element */
import { ViewTransition } from "react";
import Link from "next/link";
import { formatPrice, timeAgo } from "@/lib/format";

export type ListingSummary = {
  id: string;
  title: string;
  price_cents: number;
  category: string;
  /** Display URLs (signed by the page), not raw storage paths. */
  images: string[];
  created_at: string;
  /** Shown when the page mixes listings from several schools. */
  campusName?: string;
};

export default function ListingCard({ l }: { l: ListingSummary }) {
  return (
    <Link href={`/listings/${l.id}`} transitionTypes={["nav-forward"]} className="listing-card group block min-w-0">
      <ViewTransition name={`photo-${l.id}`} share="photo" default="none">
        <div className="aspect-square overflow-hidden bg-fill">
          {l.images[0] ? (
            <img src={l.images[0]} alt="" className="listing-photo h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-soft">No photo</div>
          )}
        </div>
      </ViewTransition>
      <div className="mt-2.5 justify-between gap-3 font-medium sm:flex">
        <div className="line-clamp-2 min-w-0 wrap-anywhere underline-offset-4 group-hover:underline sm:line-clamp-1">
          {l.title}
        </div>
        <div className="tabular-nums">{formatPrice(l.price_cents)}</div>
      </div>
      <div className="text-sm text-soft">
        {l.campusName && <span className="block truncate">{l.campusName}</span>}
        {timeAgo(l.created_at)}
      </div>
    </Link>
  );
}
