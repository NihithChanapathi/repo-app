"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FormError from "@/components/FormError";
import { CATEGORIES, MAX_PHOTOS, type CategoryId } from "@/config/app";
import { createClient } from "@/lib/supabase/client";
import { LISTING_IMAGES_BUCKET } from "@/lib/listing-images";


export default function SellForm({ userId, campusId }: { userId: string; campusId: string }) {
  const router = useRouter();
  const [category, setCategory] = useState<CategoryId>("dorm");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const fd = new FormData(e.currentTarget);
    const supabase = createClient();

    try {
      const images: string[] = [];
      for (const file of files) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from(LISTING_IMAGES_BUCKET)
          .upload(path, file, { contentType: file.type });
        if (upErr) throw upErr;
        // Store the storage path, not a URL: the bucket is private, so pages
        // create short-lived signed URLs when they show the photo.
        images.push(path);
      }

      const dollars = Number(fd.get("price"));
      if (!Number.isFinite(dollars) || dollars < 0) throw new Error("Enter a valid price.");

      const str = (k: string) => (String(fd.get(k) ?? "").trim() || null);
      const { data, error: insErr } = await supabase
        .from("listings")
        .insert({
          seller_id: userId,
          campus_id: campusId,
          category,
          title: String(fd.get("title")).trim(),
          description: String(fd.get("description") ?? "").trim(),
          price_cents: Math.round(dollars * 100),
          condition: str("condition"),
          location: str("location"),
          event_date: category === "tickets" || category === "parking" ? str("event_date") : null,
          lease_start: category === "sublease" ? str("lease_start") : null,
          lease_end: category === "sublease" ? str("lease_end") : null,
          images,
        })
        .select("id")
        .single();
      if (insErr) throw insErr;
      router.push(`/listings/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-5">
      <div>
        <label htmlFor="category" className="field-label">Category</label>
        <select
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value as CategoryId)}
          className="field"
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="title" className="field-label">Title</label>
        <input id="title" name="title" required minLength={3} maxLength={100} className="field" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="price" className="field-label">Price in dollars</label>
          <input id="price" name="price" type="number" min="0" max="10000" step="0.01" required placeholder="0 if free" className="field" />
        </div>
        <div>
          <label htmlFor="condition" className="field-label">Condition</label>
          <input id="condition" name="condition" placeholder="Like new" className="field" />
        </div>
      </div>

      {(category === "tickets" || category === "parking") && (
        <div>
          <label htmlFor="event_date" className="field-label">Event date</label>
          <input id="event_date" name="event_date" type="date" required className="field" />
        </div>
      )}
      {category === "sublease" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="lease_start" className="field-label">Lease starts</label>
            <input id="lease_start" name="lease_start" type="date" required className="field" />
          </div>
          <div>
            <label htmlFor="lease_end" className="field-label">Lease ends</label>
            <input id="lease_end" name="lease_end" type="date" required className="field" />
          </div>
        </div>
      )}

      <div>
        <label htmlFor="location" className="field-label">Pickup spot or area</label>
        <input id="location" name="location" placeholder="Student union" className="field" />
      </div>

      <div>
        <label htmlFor="description" className="field-label">Description</label>
        <textarea id="description" name="description" rows={4} maxLength={2000} className="field" />
      </div>

      <div>
        <label htmlFor="photos" className="field-label">Photos (up to {MAX_PHOTOS})</label>
        <input
          id="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files ?? []).slice(0, MAX_PHOTOS))}
          className="w-full text-[0.9375rem] file:mr-4 file:min-h-11 file:cursor-pointer file:rounded-sm file:border file:border-solid file:border-edge file:bg-transparent file:px-4 file:font-medium file:text-ink hover:file:bg-fill"
        />
        {files.length > 0 && <p className="mt-2 text-sm text-soft">{files.length} selected</p>}
      </div>

      {(category === "tickets" || category === "parking" || category === "sublease") && (
        <p className="rounded-sm bg-leaf p-4 text-sm">
          Only list tickets, passes or leases you&apos;re allowed to transfer. Check your school&apos;s
          and landlord&apos;s rules first. Buyers should confirm the transfer before paying.
        </p>
      )}

      <FormError>{error}</FormError>
      <button
        disabled={busy}
        className="btn w-full"
      >
        {busy ? "Posting…" : "Post listing"}
      </button>
    </form>
  );
}
