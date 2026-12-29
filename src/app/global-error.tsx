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
      <body className="flex min-h-full items-center justify-center px-5 font-sans">
        <title>{`Something went wrong · ${APP_NAME}`}</title>
        <div className="max-w-[25rem]">
          <h1 className="text-[2rem] leading-tight font-medium sm:text-[2.375rem]">Something went wrong</h1>
          <p className="mt-3 text-soft">
            {APP_NAME} hit an unexpected error. Try again, or come back in a minute.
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
      </body>
    </html>
  );
}
