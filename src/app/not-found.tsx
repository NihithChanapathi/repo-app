import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-[25rem] py-16">
      <h1 className="text-[2rem] leading-tight font-medium sm:text-[2.375rem]">Page not found</h1>
      <p className="mt-3 text-soft">
        This page doesn&apos;t exist, or the listing was sold or removed.
      </p>
      <Link
        href="/"
        className="btn mt-7"
      >
        Back to listings
      </Link>
    </div>
  );
}
