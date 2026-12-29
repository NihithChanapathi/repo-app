"use client";

import { useRouter } from "next/navigation";

/** Go to a page after signing in or changing the session, and re-render the header to match. */
export function useSessionRedirect() {
  const router = useRouter();
  return (path: string) => {
    router.replace(path);
    router.refresh();
  };
}
