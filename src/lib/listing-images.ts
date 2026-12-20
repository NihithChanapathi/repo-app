import type { SupabaseClient } from "@supabase/supabase-js";

// Listing photos live in a private Storage bucket. `listings.images` stores
// storage paths like "<user_id>/<uuid>.jpg", not URLs. To show a photo, the
// server asks Supabase for a short-lived "signed URL" (a link with a token that
// expires). Supabase only signs files the signed-in user may read under the
// storage policies, so campus isolation still applies to photos.

export const LISTING_IMAGES_BUCKET = "listing-images";

/** How long a signed photo URL stays valid, in seconds (1 hour). */
export const SIGNED_URL_EXPIRES_IN = 60 * 60;

// Older listings stored full public URLs, e.g.
// https://<project>.supabase.co/storage/v1/object/public/listing-images/<path>
const LEGACY_PUBLIC_MARKER = `/storage/v1/object/public/${LISTING_IMAGES_BUCKET}/`;

/**
 * Turns an entry from `listings.images` into a storage path.
 * Accepts both bare paths (current format) and legacy public URLs, so pages
 * keep working before and after the data migration runs.
 * Returns null for anything that isn't a photo in our bucket.
 */
export function toStoragePath(entry: string): string | null {
  const value = entry.trim();
  if (!value) return null;

  if (/^https?:\/\//i.test(value)) {
    let pathname: string;
    try {
      pathname = new URL(value).pathname;
    } catch {
      return null;
    }
    const i = pathname.indexOf(LEGACY_PUBLIC_MARKER);
    if (i === -1) return null;
    const raw = pathname.slice(i + LEGACY_PUBLIC_MARKER.length);
    try {
      return decodeURIComponent(raw) || null;
    } catch {
      return null;
    }
  }

  return value.replace(/^\/+/, "") || null;
}

/** Unique storage paths for all the given `images` arrays, in first-seen order. */
export function collectStoragePaths(imageLists: (string[] | null | undefined)[]): string[] {
  const paths = new Set<string>();
  for (const list of imageLists) {
    for (const entry of list ?? []) {
      const path = toStoragePath(entry);
      if (path) paths.add(path);
    }
  }
  return [...paths];
}

/**
 * Maps each original `images` entry to a display URL using the signed URLs
 * Supabase returned (keyed by path). Entries without a signed URL (for example
 * a file the user may not read, or one that was deleted) are dropped.
 */
export function resolveImageUrls(entries: string[] | null | undefined, signed: Map<string, string>): string[] {
  const urls: string[] = [];
  for (const entry of entries ?? []) {
    const path = toStoragePath(entry);
    const url = path ? signed.get(path) : undefined;
    if (url) urls.push(url);
  }
  return urls;
}

/**
 * Creates signed URLs for every photo in the given `images` arrays with one
 * Storage request. Use the signed-in user's server client so the storage
 * policies decide which photos they can see.
 * Returns a Map from storage path to signed URL.
 */
export async function signListingImages(
  supabase: SupabaseClient,
  imageLists: (string[] | null | undefined)[],
): Promise<Map<string, string>> {
  const signed = new Map<string, string>();
  const paths = collectStoragePaths(imageLists);
  if (paths.length === 0) return signed;

  const { data, error } = await supabase.storage
    .from(LISTING_IMAGES_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_EXPIRES_IN);
  if (error || !data) return signed;

  for (const item of data) {
    if (!item.error && item.path && item.signedUrl) signed.set(item.path, item.signedUrl);
  }
  return signed;
}
