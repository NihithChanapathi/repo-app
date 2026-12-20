"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import Link from "next/link";

// Shown when a page throws while rendering. The header and footer from the
// root layout stay visible. `retry` re-fetches and re-renders the page.
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-sm py-16 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-sm text-neutral-600">
        That didn&apos;t load. It&apos;s probably temporary, so try again.
      </p>
      <div className="mt-6 flex items-center justify-center gap-4 text-sm">
        <button
          onClick={() => retry()}
          className="rounded-full bg-neutral-900 px-4 py-1.5 font-medium text-white hover:bg-neutral-700"
        >
          Try again
        </button>
        <Link href="/" className="text-neutral-600 hover:text-neutral-900">
          Go home
        </Link>
      </div>
    </div>
  );
}
