-- Let students browse listings at any school.
--
-- Before: students could only see listings, seller names and photos from their own campus.
-- After: signed-in students can see ACTIVE listings from every school, with the seller's display
-- name and photos. Students still sell only at their own school: the insert and update policies on
-- listings keep checking public.my_campus(). Chats, reports and removed or sold listings are as
-- private as before.

-- ---------- 1. Listings ----------
drop policy "listings: same campus" on public.listings;

create policy "listings: active or own" on public.listings
  for select to authenticated
  using (
    public.my_campus() is not null -- must have a student profile
    and (status = 'active' or seller_id = auth.uid())
  );

create index if not exists listings_seller_idx on public.listings (seller_id);
-- The photo policy below compares seller ids as text.
create index if not exists listings_seller_text_idx on public.listings ((seller_id::text));

-- ---------- 2. Profiles (display name and school) ----------
-- Other schools' students are visible only when there's a reason: they have an active listing, or
-- you're in a conversation with them.
drop policy "profiles readable by campus" on public.profiles;

create policy "profiles: campus, sellers and chats" on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or campus_id = public.my_campus()
    or exists (
      select 1 from public.listings l
      where l.seller_id = profiles.id and l.status = 'active'
    )
    or exists (
      select 1 from public.conversations c
      where (c.buyer_id = auth.uid() and c.seller_id = profiles.id)
         or (c.seller_id = auth.uid() and c.buyer_id = profiles.id)
    )
  );

-- ---------- 3. Photos ----------
-- You can open a photo if it's in your own folder, or it belongs to a listing you can see. The
-- listing must be by the student who uploaded the photo. Otherwise someone could put another
-- student's file path in their own listing to get access to it.
drop policy "listing images: same campus read" on storage.objects;

create policy "listing images: own or visible listing" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'listing-images'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.listings l
        where l.seller_id::text = (storage.foldername(objects.name))[1]
          and objects.name = any (l.images)
      )
    )
  );

-- ---------- 4. Schools to choose from ----------
-- Runs with the caller's own permissions, so it only counts listings they can see.
create function public.campuses_with_listings()
returns table (id text, name text, listings bigint)
language sql stable set search_path = '' as $$
  select c.id, c.name, count(*)
  from public.listings l
  join public.campuses c on c.id = l.campus_id
  where l.status = 'active'
  group by c.id, c.name
  order by count(*) desc, c.name
  limit 500
$$;
revoke execute on function public.campuses_with_listings() from public, anon;
grant execute on function public.campuses_with_listings() to authenticated;
