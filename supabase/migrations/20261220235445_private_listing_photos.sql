-- Make listing photos private (GitHub issue #11).
--
-- Before: the listing-images bucket was public, so anyone with a photo's URL
-- (even someone not signed in) could view it. Public URLs skip the storage
-- policies entirely.
-- After: the bucket is private. The app shows photos through short-lived
-- signed URLs that the server creates with the signed-in user's session, so the
-- existing "listing images: same campus read" policy (signed in, and the
-- uploader is on your campus) decides who can see each photo.
--
-- No storage policies change here: upload-to-own-folder, delete-own and
-- same-campus-read from earlier migrations stay as they are.

-- ---------- 1. Make the bucket private ----------
update storage.buckets
set public = false
where id = 'listing-images';

-- ---------- 2. Store paths instead of public URLs ----------
-- Older listings saved full public URLs in listings.images, like
--   https://<project>.supabase.co/storage/v1/object/public/listing-images/<user_id>/<file>
-- Those URLs stop working once the bucket is private, so convert each one to the
-- bare storage path "<user_id>/<file>" that the app now signs. Entries that are
-- already paths don't match the pattern and are left unchanged, and photo order
-- is kept (with ordinality). Only rows with at least one legacy URL are updated.
update public.listings
set images = array(
  select regexp_replace(
    img,
    '^https?://[^/]+/storage/v1/object/public/listing-images/([^?#]*).*$',
    '\1'
  )
  from unnest(images) with ordinality as t(img, ord)
  order by ord
)
where exists (
  select 1
  from unnest(images) as img
  where img ~ '^https?://[^/]+/storage/v1/object/public/listing-images/'
);
