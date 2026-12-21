-- Let moderators remove a listing in a way the seller can't undo (GitHub issue #39).
--
-- Problem: docs/MODERATION.md removes a listing by setting status = 'removed', but
-- the "listings: update own" policy lets the seller update any column of their own
-- listing, so they could set it straight back to 'active'.
--
-- Fix: a moderator_locked flag. Moderators set it (with the service role or the
-- dashboard, which bypass RLS). Sellers can't update a locked listing at all, and
-- can't clear the flag, because both the USING and WITH CHECK parts of the policy
-- require moderator_locked = false. Sellers also can't delete a locked listing:
-- otherwise they could delete it and insert a new row with the same id (and the
-- delete would cascade away its reports). The locked row stays as a tombstone,
-- so its id can't be reused.

alter table public.listings
  add column moderator_locked boolean not null default false;

-- A lock only makes sense on a removed listing, so a moderator can't lock a
-- listing and accidentally leave it live.
alter table public.listings
  add constraint listings_lock_implies_removed
  check (not moderator_locked or status = 'removed');

comment on column public.listings.moderator_locked is
  'Set by moderators only. When true, the seller cannot edit or relist the listing.';

drop policy "listings: update own" on public.listings;

create policy "listings: update own" on public.listings
  for update to authenticated
  using (seller_id = auth.uid() and not moderator_locked)
  with check (
    seller_id = auth.uid()
    and campus_id = public.my_campus()
    and not moderator_locked
  );

-- New listings start unlocked. Sellers can't insert a locked listing either
-- (harmless, but keeps the flag meaning "a moderator did this").
drop policy "listings: insert own" on public.listings;

create policy "listings: insert own" on public.listings
  for insert to authenticated
  with check (
    seller_id = auth.uid()
    and campus_id = public.my_campus()
    and not moderator_locked
  );

drop policy "listings: delete own" on public.listings;

create policy "listings: delete own" on public.listings
  for delete to authenticated
  using (seller_id = auth.uid() and not moderator_locked);
