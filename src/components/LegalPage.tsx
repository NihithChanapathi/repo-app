import Link from "next/link";

// Shared layout for the Terms of Service and Privacy Policy pages: a readable column of
// headed sections. Keeps the two pages looking the same without a typography plugin.

export const LEGAL_LAST_UPDATED = "December 20, 2026";

// PLACEHOLDER: replace with a real inbox the team checks before launch.
export const LEGAL_CONTACT = "[contact email]";

export function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-2xl space-y-6 py-4 text-sm leading-relaxed text-neutral-700">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-neutral-900">{title}</h1>
        <p className="text-xs text-neutral-500">Last updated: {LEGAL_LAST_UPDATED}</p>
        <p>{intro}</p>
      </header>
      {children}
      <p className="border-t border-neutral-200 pt-4 text-xs text-neutral-500">
        See also the <Link href="/terms" className="underline hover:text-neutral-900">Terms of Service</Link>{" "}
        and the <Link href="/privacy" className="underline hover:text-neutral-900">Privacy Policy</Link>.
      </p>
    </article>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
      {children}
    </section>
  );
}

export function LegalList({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-1 pl-5">{children}</ul>;
}
