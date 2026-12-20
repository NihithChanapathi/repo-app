-- Lock profiles.campus_id so users cannot move themselves to another campus.
--
-- Problem: the "update own profile" policy only checks that the row is yours
-- (id = auth.uid()), and RLS policies cannot limit *which columns* change.
-- Signed-in users had UPDATE on every column, including campus_id. Every
-- campus-isolation policy relies on public.my_campus(), which reads that column,
-- so a user could edit their own campus_id and see another campus's listings.
--
-- Fix: column-level privileges. Postgres checks these before RLS, so users can
-- update display_name only. campus_id is still set once by handle_new_user()
-- (a security definer trigger, so it is not affected by these grants).

-- Take away UPDATE on the whole table...
revoke update on public.profiles from authenticated, anon;

-- Users never create or delete profiles themselves (handle_new_user() creates
-- them), so remove those privileges too. Today RLS already denies them because
-- no policy allows them; this keeps the hole closed if a policy is added later.
revoke insert, delete on public.profiles from authenticated, anon;

-- ...and give back UPDATE on just the column users are allowed to edit.
-- The "update own profile" RLS policy still limits this to their own row.
grant update (display_name) on public.profiles to authenticated;
