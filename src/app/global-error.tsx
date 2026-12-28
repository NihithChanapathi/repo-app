"use client"; // Error boundaries must be Client Components.

import { useEffect } from "react";
import Link from "next/link";
import { APP_NAME } from "@/config/app";
import "./globals.css";

// Last-resort page for errors in the root layout itself (for example the
// header). It replaces the whole layout, so it needs its own <html> and <body>.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full items-center justify-center bg-neutral-50 px-4 font-sans text-neutral-900">
        <title>{`Something went wrong · ${APP_NAME}`}</title>
        <div className="max-w-sm text-center">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-neutral-600">
            {APP_NAME} hit an unexpected error. Try again, or come back in a minute.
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
      </body>
    </html>
  );
}
