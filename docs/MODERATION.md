# Moderation runbook

This is the step-by-step guide for whoever is on moderation duty. It assumes you've never used the Supabase
dashboard before. Everything here happens in the **Supabase dashboard** (https://supabase.com/dashboard, open the
Repo project). There's no admin page in the app yet.

> **Be careful.** The dashboard (Table Editor and SQL Editor) runs with full admin rights and **ignores row-level
> security** (the rules that normally keep each student's data private). You can see and change everything, on
> every campus. Look only at what you need for the report you're handling, and never copy students' data or
> messages anywhere else.

## Quick reference

| I want to... | Do this |
|---|---|
| See new reports | [Run the "new reports" query](#2-see-new-reports) in SQL Editor |
| Hide a listing | [Set `listings.status` to `removed`](#3-remove-a-listing) |
| Stop someone from using Repo | [Ban the user](#4-block-a-user) in Authentication → Users |
| Handle something illegal or dangerous | [Follow the urgent steps](#5-illegal-or-unsafe-content) |
| Handle a "delete my account" email | [Follow the deletion steps](#7-account-deletion-requests) |

## 1. Where reports live

When a student taps **Report** on a listing, the app adds a row to the `public.reports` table:

| Column | Meaning |
|---|---|
| `id` | The report's id |
| `reporter_id` | Who reported it (a `profiles.id`, which is the same as their Auth user id) |
| `listing_id` | The reported listing (`listings.id`) |
| `reason` | What the student typed (3 to 500 characters) |
| `created_at` | When it was reported |

Students can **create** reports but can't **read** any, not even their own: the table has no select policy. Only
the service role (the admin key, which is never used in the app) and the Supabase dashboard can see them.

The table has no "resolved" column, so the app can't tell which reports you've already handled. Use the query
below with the date you last checked (see [Keeping track](#keeping-track)).

Good to know: if a listing is **deleted** (not just removed), its reports are deleted with it (`on delete cascade`).
That's why this guide always says to set a listing's status to `removed` instead of deleting it: it keeps the
evidence.

## 2. See new reports

### Option A: Table Editor (quick look)

1. In the left sidebar click **Table Editor**, then the **reports** table.
2. Click the `created_at` column header and sort **descending** so the newest are on top.
3. To see the listing, copy its `listing_id`, open the **listings** table, and filter by `id` equal to that value.

This works, but you only see ids. Option B shows everything on one screen.

### Option B: SQL Editor (recommended)

1. In the left sidebar click **SQL Editor**, then **New query**.
2. Paste this query, change the date on the last line to the last time you checked, and click **Run**.

```sql
-- New reports, newest first, with the listing, the seller and the reporter.
select
  r.created_at                 as reported_at,
  r.reason,
  l.id                         as listing_id,
  l.title,
  l.status                     as listing_status,
  l.campus_id,
  l.category,
  l.price_cents / 100.0        as price_dollars,
  l.description,
  l.images,
  seller.id                    as seller_id,
  seller.display_name          as seller_name,
  seller_user.email            as seller_email,
  reporter.id                  as reporter_id,
  reporter.display_name        as reporter_name,
  reporter_user.email          as reporter_email,
  (select count(*) from public.reports r2 where r2.listing_id = l.id) as reports_on_listing,
  r.id                         as report_id
from public.reports r
join public.listings l              on l.id = r.listing_id
join public.profiles seller         on seller.id = l.seller_id
join auth.users      seller_user    on seller_user.id = l.seller_id
join public.profiles reporter       on reporter.id = r.reporter_id
join auth.users      reporter_user  on reporter_user.id = r.reporter_id
where r.created_at >= '2026-12-20'   -- change to the date you last checked
order by r.created_at desc;
```

Emails come from `auth.users` because `profiles` doesn't store them. Only use them to contact a student about
this report.

Tip: click **Save** in the SQL Editor and name it "New reports" so you don't have to paste it every time.

To see **everything one user has posted** (handy when deciding whether to ban), replace the id and run:

```sql
select id, title, status, campus_id, created_at
from public.listings
where seller_id = 'PASTE-USER-ID-HERE'
order by created_at desc;
```

## 3. Remove a listing

Removing a listing hides it from every student except the seller. It isn't deleted, so you can undo it.

**SQL Editor** (paste the listing id from the report query):

```sql
update public.listings
set status = 'removed', moderator_locked = true
where id = 'PASTE-LISTING-ID-HERE';
```

`moderator_locked = true` stops the seller from editing or relisting it (added in issue #39).

The result should say `Success. 1 row affected` (or similar). 0 rows means the id was wrong.

**Or in Table Editor:** open **listings**, find the row, set `status` to `removed` and `moderator_locked` to `true`, and save.

To undo a removal, set `status` back to `active` and `moderator_locked` back to `false`.

Things to know:

- `status` can only be `active`, `sold` or `removed` (it's an enum, a fixed list of allowed values).
- **Always set `moderator_locked`.** Without it, the seller can set their listing back to `active` themselves.
  (Requires the issue #39 migration to be applied.)
- **Photos can still be seen by students on the same campus** who open them through the app, and anyone holding a
  signed photo link can view it for about an hour after it was made. For harmful photos, also delete the files:
  **Storage** → **listing-images** → open the folder named after the seller's user id → select the files named in
  the listing's `images` column → **Delete**.

## 4. Block a user

Ban someone for scams, harassment, repeated rule-breaking, or anything in section 5.

1. Left sidebar → **Authentication** → **Users**.
2. Search for their email (from the report query) or paste their user id.
3. Click the user (or the **...** menu on their row) and choose **Ban user**. Pick a duration; choose the longest
   one for a permanent ban.
4. Remove their active listings so they disappear from the feed:

   ```sql
   update public.listings
   set status = 'removed', moderator_locked = true
   where seller_id = 'PASTE-USER-ID-HERE' and status = 'active';
   ```

A banned user can't sign in again until the ban ends. Their profile, listings and messages stay in the database,
which keeps the evidence.

**Ban or delete?** Prefer **ban**. Deleting the user (same menu, **Delete user**) erases their profile, listings,
conversations, messages and the reports they made or that were made about their listings, all at once (cascading
deletes), and they could sign up again later with the same email. Only delete when the person asks for it
(section 7), or when the content is so harmful it must not be kept (section 5).

## 5. Illegal or unsafe content

Act on these **right away**, before anything else on this list.

| What you see | What to do |
|---|---|
| Someone is in **immediate danger** (threats of violence, self-harm) | Call **911** or campus police first. Then remove the listing and ban the user. |
| **Sexual content involving a minor** | **Don't** download, screenshot, forward or show it to anyone. Remove the listing, delete the photo files (section 3), ban the user, and report it to the NCMEC CyberTipline: https://report.cybertip.org. Tell Nihith immediately. |
| Weapons, drugs, alcohol, stolen goods, fake IDs, fake or stolen tickets | Remove the listing, ban the user. If a crime may be involved, tell Nihith, who decides whether to contact campus police. |
| Scams (asking for payment up front, phishing links, fake sublets) | Remove the listing, ban the user. If you know of students who were messaged, consider warning them by email. |
| Harassment, hate speech, explicit content | Remove the listing, ban the user. |
| Personal information about someone else (phone numbers, addresses, photos of a person without consent) | Remove the listing. Ban if it was deliberate. |
| Normal rule-breaking (wrong category, duplicate posts, a non-student item) | Remove the listing. Email the seller if it was an honest mistake. No ban needed. |

**Keep evidence** for anything serious: write down the listing id, user id, report id, what you saw and when, in
the moderation log (see [Keeping track](#keeping-track)). Don't delete the user or the listing unless the table
above tells you to delete files. Police or the university may ask for the records later.

**When in doubt, remove the listing first and ask Nihith.** Removing is easy to undo; harm isn't.

## 6. Target response times

| Type of report | Act within |
|---|---|
| Danger to someone, child sexual content, threats | **As soon as you see it** (aim for under 2 hours while awake) |
| Other illegal items, scams, harassment | **24 hours** |
| Everything else | **48 hours** |
| Account deletion and data requests (section 7) | Reply within **3 days**, finish within **30 days** |

Check for new reports **at least once a day** while the site is live. If you'll be unavailable (exams, travel),
hand moderation to someone else and tell the team.

## 7. Account deletion requests

The Privacy Policy tells students to email us from their campus address to delete their account, have specific
listings or photos deleted, or ask what data we hold. When one arrives:

1. **Check it's really them.** The email must come **from the same address** as the account. Find it in
   **Authentication** → **Users** (search by email). If it comes from a different address, reply asking them to
   write from their campus email. Don't delete anything yet.
2. **Check for open reports about them.** Run the report query with an early date and look for their
   `seller_id`. If they're under investigation for something serious (section 5), keep the evidence and ask
   Nihith before deleting.
3. **Delete their photos first.** **Storage** → **listing-images** → select the folder named after their user
   id → **Delete**. Deleting the account doesn't remove storage files automatically.
4. **Delete the account.** **Authentication** → **Users** → their row → **Delete user**. This automatically
   deletes their profile, listings, conversations, messages and reports.
5. **Confirm it worked.** In SQL Editor this should return `0`:

   ```sql
   select count(*) from public.profiles where id = 'PASTE-USER-ID-HERE';
   ```

6. **Reply to them**, for example:

   > Hi, we've deleted your Repo account along with your profile, listings, photos and messages. Backups and our
   > service providers' logs may keep copies for a limited time before they expire. You're welcome to sign up again
   > with your campus email at any time. Thanks for using Repo.

For a **"what data do you have about me"** request: send them their display name, campus, account creation date
and a list of their listings (the "everything one user has posted" query in section 2). Don't send messages or
anything about other students.

For a request to delete **one listing or photo** only: remove the listing (section 3), delete its photo files from
Storage, and if they want it gone for good, delete the row:
`delete from public.listings where id = 'PASTE-LISTING-ID-HERE';` (this also deletes its conversations, messages and
reports, so don't do it for a listing under investigation).

## Keeping track

The database doesn't record which reports have been handled or who handled them, so keep a simple log (a private
spreadsheet shared only with moderators works). For each report write: date, report id, listing id, user id, what
you decided (no action / removed / banned / escalated), and who handled it. Next time, run the report query with
the date of your last entry.
