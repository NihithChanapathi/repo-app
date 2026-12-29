import Link from "next/link";
import { CATEGORIES } from "@/config/app";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import CampusPicker, { type School } from "@/components/CampusPicker";
import ListingCard, { type ListingSummary } from "@/components/ListingCard";
import { resolveImageUrls, signListingImages } from "@/lib/listing-images";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; campus?: string }>;
}) {
  if (!isSupabaseConfigured) return <SetupNotice />;

  const { category, q, campus: requested } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return <Landing />;

  const { data: profile } = await supabase
    .from("profiles")
    .select("campus:campuses(id, name)")
    .eq("id", user.id)
    .single();
  const home = (profile?.campus as unknown as School | null) ?? null;

  // ?campus= is another school's id, or "all". Without it, students see their own school.
  const [{ data: active }, { data: other }] = await Promise.all([
    supabase.rpc("campuses_with_listings"),
    requested && requested !== "all" && requested !== home?.id
      ? supabase.from("campuses").select("id, name").eq("id", requested).maybeSingle()
      : { data: null },
  ]);
  const showAll = requested === "all";
  const campus: School | null = showAll ? null : (other ?? home);
  const atHome = !showAll && campus?.id === home?.id;

  let query = supabase
    .from("listings")
    .select("id, title, price_cents, category, images, created_at, campus:campuses(name)")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(60);
  if (campus) query = query.eq("campus_id", campus.id);
  if (category && CATEGORIES.some((c) => c.id === category)) query = query.eq("category", category);
  if (q) query = query.ilike("title", `%${q.replace(/[%,()]/g, " ").trim()}%`);
  const { data } = await query;
  const rows = (data ?? []) as unknown as (ListingSummary & { campus: { name: string } | null })[];
  // Photos are private: turn stored paths into signed URLs with one request for
  // the page. Cards only show the first photo, so only that one is signed.
  const covers = rows.map((l) => l.images.slice(0, 1));
  const signed = await signListingImages(supabase, covers);
  const listings = rows.map((l, i) => ({
    ...l,
    images: resolveImageUrls(covers[i], signed),
    campusName: showAll ? l.campus?.name : undefined,
  }));

  const tab = (active: boolean) =>
    `-mb-px whitespace-nowrap border-b-2 pb-3 -outline-offset-2 ${
      active ? "border-accent font-medium text-accent" : "border-transparent text-soft hover:text-ink"
    }`;
  const campusParam = showAll ? "all" : atHome ? undefined : campus?.id;
  const categoryHref = (id?: string) => {
    const params = new URLSearchParams();
    if (campusParam) params.set("campus", campusParam);
    if (id) params.set("category", id);
    if (q) params.set("q", q);
    return params.size ? `/?${params}` : "/";
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <h1 className="text-[2rem] leading-tight font-medium sm:text-[2.5rem]">
          For sale at{" "}
          <CampusPicker
            label={showAll ? "all schools" : (campus?.name ?? "your school")}
            current={showAll ? "all" : campus?.id}
            home={home}
            active={(active ?? []) as (School & { listings: number })[]}
            category={category}
            q={q}
          />
        </h1>
        <form role="search" className="w-full sm:w-80">
          <input
            name="q"
            type="search"
            aria-label="Search listings"
            defaultValue={q}
            placeholder="Search listings"
            className="field border-transparent bg-fill"
          />
          {category && <input type="hidden" name="category" value={category} />}
          {campusParam && <input type="hidden" name="campus" value={campusParam} />}
        </form>
      </div>

      <nav
        aria-label="Categories"
        className="mt-6 flex gap-6 overflow-x-auto border-b border-line text-[0.9375rem] [scrollbar-width:none]"
      >
        <Link href={categoryHref()} aria-current={!category ? "page" : undefined} className={tab(!category)}>
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={categoryHref(c.id)}
            aria-current={category === c.id ? "page" : undefined}
            className={tab(category === c.id)}
          >
            {c.label}
          </Link>
        ))}
      </nav>

      {listings.length > 0 ? (
        <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-4">
          {listings.map((l) => (
            <ListingCard key={l.id} l={l} />
          ))}
        </div>
      ) : q || category ? (
        <div className="py-16">
          <p className="text-xl font-medium">No listings match.</p>
          <p className="mt-1 text-soft">Try another word or category.</p>
          <Link href={campusParam ? `/?campus=${campusParam}` : "/"} className="btn btn-quiet mt-6">
            Clear search
          </Link>
        </div>
      ) : !atHome ? (
        <div className="py-16">
          <p className="text-xl font-medium">Nothing for sale here yet.</p>
          <p className="mt-1 text-soft">Try another school, or go back to yours.</p>
          <Link href="/" className="btn btn-quiet mt-6">
            Back to {home?.name ?? "your school"}
          </Link>
        </div>
      ) : (
        <div className="py-16">
          <p className="text-xl font-medium">Nothing for sale yet.</p>
          <p className="mt-1 text-soft">Post something and be the first.</p>
          <Link href="/sell" className="btn mt-6">
            Post a listing
          </Link>
        </div>
      )}
    </div>
  );
}

function Landing() {
  const facts = [
    ["School email required", "Any .edu address works, at any school."],
    ["Your school first", "See what’s for sale at yours, then look around other schools."],
    ["Meet on campus", "Message the seller, then pick a public spot to meet."],
  ];
  return (
    <div className="flex flex-1 flex-col">
      <section className="my-auto py-10 sm:py-14">
        <h1 className="max-w-[11em] text-[clamp(2.875rem,8.2vw,7rem)] leading-[0.98] font-medium tracking-[-0.05em] text-accent">
          Buy and sell with students at your school.
        </h1>
        <p className="mt-6 max-w-[30em] text-[1.0625rem] text-soft sm:text-[1.1875rem]">
          Dorm furniture, game tickets, parking passes and subleases, sold by people you can meet
          between classes.
        </p>
        <div className="mt-8 flex items-center gap-6">
          <Link href="/signup" className="btn">
            Create account
          </Link>
          <Link href="/login" className="text-link">
            Sign in
          </Link>
        </div>
      </section>
      <section aria-label="How it works" className="grid gap-6 pb-6 sm:grid-cols-3 sm:gap-12">
        {facts.map(([title, text]) => (
          <div key={title}>
            <h2 className="text-[1.0625rem] font-semibold">{title}</h2>
            <p className="mt-1 max-w-[32ch] text-soft">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

function SetupNotice() {
  return (
    <div className="mx-auto max-w-xl rounded-sm bg-fill p-6 text-[0.9375rem]">
      <h1 className="text-xl font-medium">Almost there: connect Supabase</h1>
      <ol className="mt-3 list-decimal space-y-1 pl-5">
        <li>Create a free project at supabase.com.</li>
        <li>Run <code>supabase db push</code> to apply the database migrations.</li>
        <li>Copy <code>.env.example</code> to <code>.env.local</code> and fill in the URL and anon key.</li>
        <li>Restart <code>npm run dev</code>.</li>
      </ol>
      <p className="mt-3 text-soft">See README.md for the full walkthrough.</p>
    </div>
  );
}
