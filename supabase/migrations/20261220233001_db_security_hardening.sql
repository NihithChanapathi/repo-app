-- Security hardening from the review of 20261023161818_initial_schema.sql.
-- Each section fixes one finding. The critical campus_id fix is in a separate
-- migration (lock_profile_campus), so it is not repeated here.

-- ---------- 1. Listing photos: only signed-in students on the same campus ----------
-- Before: "listing images: public read" had no role, so anyone, even someone
-- not signed in (anon), could list every file in the bucket and find every
-- photo from every campus.
-- After: you must be signed in, and you can only list/download files in a
-- folder that belongs to a student on your campus (folders are named after the
-- uploader's user id, see "upload to own folder" below). Your own folder is
-- included because your own profile is on your campus.
--
-- Note: the bucket is still public, so a photo's direct public URL keeps
-- working for anyone who has the link (public URLs skip these policies). That
-- keeps existing listings working; making the bucket private and switching the
-- app to signed URLs is a follow-up change.
drop policy "listing images: public read" on storage.objects;

create policy "listing images: same campus read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'listing-images'
    and exists (
      select 1 from public.profiles p
      where p.id::text = (storage.foldername(name))[1]
        and p.campus_id = public.my_campus()
    )
  );

-- ---------- 2. Profiles: only visible within your campus ----------
-- Before: any signed-in user could read every profile on every campus.
-- After: you can read profiles on your own campus, plus your own profile.
-- Listing pages (seller name) and chats (buyer/seller names) only involve
-- students on the same campus, so they keep working.
drop policy "profiles readable by members" on public.profiles;

create policy "profiles readable by campus" on public.profiles
  for select to authenticated
  using (campus_id = public.my_campus() or id = auth.uid());

-- ---------- 3. Reports: only on listings you can actually see ----------
-- Before: you could file a report on any listing id, even one from another
-- campus that you are not allowed to see.
-- After: the listing must be visible to you. The subquery runs with your own
-- permissions, so the "listings: same campus" policy decides what "visible"
-- means (same campus, and active unless it is yours).
drop policy "reports: insert own" on public.reports;

create policy "reports: insert own" on public.reports
  for insert to authenticated
  with check (
    reporter_id = auth.uid()
    and exists (select 1 from public.listings l where l.id = reports.listing_id)
  );

-- ---------- 4. Photo bucket: only images, at most 5 MiB each ----------
-- Before: any file type and size could be uploaded.
-- After: Supabase Storage rejects uploads that are not JPEG, PNG or WebP, or
-- that are bigger than 5 MiB (5 * 1024 * 1024 bytes).
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'],
    file_size_limit = 5242880
where id = 'listing-images';

-- ---------- 5. Display names: 1 to 50 characters ----------
-- Before: display_name could be empty, only spaces, or extremely long.
-- After: after trimming spaces it must be 1-50 characters. Existing rows were
-- checked and all pass; the default 'Student xxxx' name is 12 characters.
alter table public.profiles
  add constraint profiles_display_name_length
  check (char_length(btrim(display_name)) between 1 and 50);
