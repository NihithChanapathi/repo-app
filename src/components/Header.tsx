import Link from "next/link";
import { APP_NAME } from "@/config/app";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export default async function Header() {
  let signedIn = false;
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    signedIn = Boolean(user);
  }

  const link = "py-2 underline-offset-4 hover:underline";
  return (
    <header className="sticky top-0 z-10 bg-paper">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center px-5 sm:h-[76px] sm:px-8">
        <Link
          href="/"
          translate="no"
          className="text-[1.4375rem] font-semibold tracking-[-0.04em] text-accent"
        >
          {APP_NAME}
        </Link>
        <nav aria-label="Main" className="ml-auto flex items-center gap-4 text-[0.9375rem] sm:gap-6">
          {signedIn ? (
            <>
              <Link href="/messages" className={link}>
                Messages
              </Link>
              <Link href="/profile" className={link}>
                Profile
              </Link>
              <Link href="/sell" className="btn btn-small">
                Sell
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className={link}>
                Sign in
              </Link>
              <Link href="/signup" className="btn btn-small">
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
