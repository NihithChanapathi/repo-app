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
    <div className="mx-auto w-full max-w-[25rem] py-16">
      <h1 className="text-[2rem] leading-tight font-medium sm:text-[2.375rem]">Something went wrong</h1>
      <p className="mt-3 text-soft">
        That didn&apos;t load. It&apos;s probably temporary, so try again.
      </p>
      <div className="mt-7 flex items-center gap-6">
        <button
          onClick={() => retry()}
          className="btn"
        >
          Try again
        </button>
        <Link href="/" className="text-link">
          Go home
        </Link>
      </div>
    </div>
  );
}
