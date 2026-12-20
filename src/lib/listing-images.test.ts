import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  collectStoragePaths,
  resolveImageUrls,
  signListingImages,
  SIGNED_URL_EXPIRES_IN,
  toStoragePath,
} from "./listing-images";

const LEGACY = "https://abc.supabase.co/storage/v1/object/public/listing-images/user-1/photo.jpg";

describe("toStoragePath", () => {
  it("returns a bare path unchanged", () => {
    expect(toStoragePath("user-1/photo.jpg")).toBe("user-1/photo.jpg");
  });

  it("extracts the path from a legacy public URL", () => {
    expect(toStoragePath(LEGACY)).toBe("user-1/photo.jpg");
  });

  it("ignores a query string on a legacy URL", () => {
    expect(toStoragePath(`${LEGACY}?t=123`)).toBe("user-1/photo.jpg");
  });

  it("decodes percent-encoded characters in a legacy URL", () => {
    expect(
      toStoragePath("https://abc.supabase.co/storage/v1/object/public/listing-images/user-1/my%20photo.jpg"),
    ).toBe("user-1/my photo.jpg");
  });

  it("strips a leading slash from a path", () => {
    expect(toStoragePath("/user-1/photo.jpg")).toBe("user-1/photo.jpg");
  });

  it.each([
    ["empty string", ""],
    ["whitespace", "   "],
    ["URL from another bucket", "https://abc.supabase.co/storage/v1/object/public/avatars/user-1/a.jpg"],
    ["unrelated URL", "https://example.com/cat.jpg"],
    ["legacy URL with no file", "https://abc.supabase.co/storage/v1/object/public/listing-images/"],
  ])("returns null for %s", (_label, entry) => {
    expect(toStoragePath(entry)).toBeNull();
  });
});

describe("collectStoragePaths", () => {
  it("dedupes across lists and formats, keeping first-seen order", () => {
    expect(
      collectStoragePaths([["user-1/a.jpg", LEGACY], null, undefined, ["user-1/photo.jpg", "user-2/b.png"]]),
    ).toEqual(["user-1/a.jpg", "user-1/photo.jpg", "user-2/b.png"]);
  });

  it("skips entries that are not photos in the bucket", () => {
    expect(collectStoragePaths([["https://example.com/x.jpg", ""]])).toEqual([]);
  });
});

describe("resolveImageUrls", () => {
  const signed = new Map([
    ["user-1/photo.jpg", "https://signed/1"],
    ["user-2/b.png", "https://signed/2"],
  ]);

  it("maps both paths and legacy URLs to signed URLs in order", () => {
    expect(resolveImageUrls(["user-2/b.png", LEGACY], signed)).toEqual(["https://signed/2", "https://signed/1"]);
  });

  it("drops entries without a signed URL", () => {
    expect(resolveImageUrls(["user-3/missing.jpg", "user-1/photo.jpg"], signed)).toEqual(["https://signed/1"]);
  });

  it("handles null and undefined", () => {
    expect(resolveImageUrls(null, signed)).toEqual([]);
    expect(resolveImageUrls(undefined, signed)).toEqual([]);
  });
});

describe("signListingImages", () => {
  function fakeClient(result: { data: unknown; error: unknown }) {
    const createSignedUrls = vi.fn().mockResolvedValue(result);
    const from = vi.fn().mockReturnValue({ createSignedUrls });
    const client = { storage: { from } } as unknown as SupabaseClient;
    return { client, from, createSignedUrls };
  }

  it("makes one batched request and returns a path to URL map", async () => {
    const { client, from, createSignedUrls } = fakeClient({
      data: [
        { path: "user-1/photo.jpg", signedUrl: "https://signed/1", error: null },
        { path: "user-2/b.png", signedUrl: null, error: "Object not found" },
      ],
      error: null,
    });
    const map = await signListingImages(client, [[LEGACY], ["user-2/b.png", "user-1/photo.jpg"]]);
    expect(from).toHaveBeenCalledWith("listing-images");
    expect(createSignedUrls).toHaveBeenCalledTimes(1);
    expect(createSignedUrls).toHaveBeenCalledWith(["user-1/photo.jpg", "user-2/b.png"], SIGNED_URL_EXPIRES_IN);
    expect([...map]).toEqual([["user-1/photo.jpg", "https://signed/1"]]);
  });

  it("skips the request when there are no photos", async () => {
    const { client, createSignedUrls } = fakeClient({ data: [], error: null });
    expect((await signListingImages(client, [[], null])).size).toBe(0);
    expect(createSignedUrls).not.toHaveBeenCalled();
  });

  it("returns an empty map when Storage errors", async () => {
    const { client } = fakeClient({ data: null, error: new Error("boom") });
    expect((await signListingImages(client, [["user-1/a.jpg"]])).size).toBe(0);
  });
});
