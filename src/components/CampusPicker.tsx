"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { searchSchools, type School } from "@/lib/schools";

export type { School };

/** The browse heading. The school name in it opens a list for switching to another school. */
export default function CampusPicker({
  label,
  current,
  home,
  active,
  category,
  q,
}: {
  label: string;
  /** The school being shown, or "all". */
  current?: string;
  home: School | null;
  /** Schools that have something for sale, busiest first. */
  active: (School & { listings: number })[];
  category?: string;
  q?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const [text, setText] = useState("");
  const [results, setResults] = useState<{ for: string; schools: School[] } | null>(null);
  const typed = text.trim();

  useEffect(() => {
    if (typed.length < 2) return;
    let stale = false;
    const timer = setTimeout(async () => {
      const schools = await searchSchools(typed);
      if (!stale) setResults({ for: typed, schools });
    }, 200);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [typed]);

  const href = (id?: string) => {
    const params = new URLSearchParams();
    if (id && id !== home?.id) params.set("campus", id);
    if (category) params.set("category", category);
    if (q) params.set("q", q);
    return params.size ? `/?${params}` : "/";
  };
  const counts = new Map(active.map((s) => [s.id, s.listings]));
  const total = active.reduce((sum, s) => sum + s.listings, 0);

  const row = (id: string, name: string, note?: string) => (
    <li key={id}>
      <Link
        href={href(id)}
        onClick={() => dialog.current?.close()}
        aria-current={id === current ? "true" : undefined}
        className="flex min-h-12 items-center justify-between gap-4 rounded-sm px-3 py-2 hover:bg-fill aria-[current=true]:font-semibold aria-[current=true]:text-accent"
      >
        <span className="min-w-0 wrap-anywhere">{name}</span>
        {note && <span className="shrink-0 text-sm font-normal text-soft">{note}</span>}
      </Link>
    </li>
  );
  const forSale = (id: string) => (counts.get(id) ? `${counts.get(id)} for sale` : undefined);

  return (
    <>
      <h1 className="display text-[2rem] leading-tight sm:text-[2.5rem]">
        For sale at{" "}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => {
            setText("");
            dialog.current?.showModal();
            // Not on phones, where the keyboard would cover the list.
            if (matchMedia("(pointer: fine)").matches) search.current?.focus();
          }}
          className="group inline text-left text-accent underline decoration-edge decoration-1 underline-offset-[0.18em] hover:decoration-current"
        >
          {label}
          <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className="ml-[0.3em] inline-block size-[0.42em] align-middle"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M1.5 4 6 8.5 10.5 4" />
          </svg>
          <span className="sr-only">, change school</span>
        </button>
      </h1>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        // Clicking the dark area outside the panel closes it.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="picker m-auto w-[min(28rem,calc(100vw-2rem))] rounded-md bg-field p-0 text-ink backdrop:bg-ink/45"
      >
        <div className="flex max-h-[min(36rem,80dvh)] flex-col p-4">
          <div className="flex items-center justify-between gap-4 pl-3">
            <h2 id={titleId} className="text-xl font-medium">
              Choose a school
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} className="min-h-11 px-3 text-link">
              Close
            </button>
          </div>
          <input
            ref={search}
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Search schools"
            placeholder="Search schools"
            autoComplete="off"
            className="field mt-2"
          />
          <ul className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {typed.length < 2 ? (
              <>
                {home && row(home.id, home.name, "Your school")}
                {row("all", "All schools", total ? `${total} for sale` : undefined)}
                {active.filter((s) => s.id !== home?.id).map((s) => row(s.id, s.name, forSale(s.id)))}
              </>
            ) : (
              results?.schools.map((s) => row(s.id, s.name, s.id === home?.id ? "Your school" : forSale(s.id)))
            )}
          </ul>
          <p aria-live="polite" className="px-3 text-soft empty:hidden">
            {typed.length >= 2 && results?.for === typed && results.schools.length === 0
              ? "No school by that name yet."
              : null}
          </p>
        </div>
      </dialog>
    </>
  );
}
