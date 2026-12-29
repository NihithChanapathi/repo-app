# Repo

[![CI](https://github.com/NihithChanapathi/repo-app/actions/workflows/ci.yml/badge.svg)](https://github.com/NihithChanapathi/repo-app/actions/workflows/ci.yml)

A student marketplace for dorm essentials, clothes, parking passes, tickets and subleases.
Anyone with a `.edu` email can join. Students see their own school's listings first and can browse
other schools, but they only sell at their own.

**Stack:** Next.js (App Router, TypeScript, Tailwind) · Supabase (Postgres, Auth, Storage, Realtime) · Vercel.

## Run it locally

1. **Create a Supabase project** (free) at https://supabase.com.
2. **Create the database:** install the [Supabase CLI](https://supabase.com/docs/guides/cli), then run `supabase login`, `supabase link --project-ref YOUR_REF` and `supabase db push`.
3. **Auth settings:** Supabase → Authentication → URL Configuration:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: add `http://localhost:3000/auth/callback`
4. **Add your keys:** copy `.env.example` to `.env.local`, then fill in the Project URL and
   anon key from Supabase → Project Settings → API.
5. Install and start:

   ```bash
   npm install
   npm run dev
   ```

   Open http://localhost:3000, create an account with an `@ncsu.edu` address, and post a test listing.

## Testing

```bash
npm test           # run all unit tests once
npm run test:watch # re-run tests as you edit
```

Tests live next to the code they cover (`*.test.ts`). They also check that the app's category
config stays in sync with `the SQL in `supabase/migrations/``. CI runs lint, type-check, tests and build on every pull request.

## Deploy (Vercel)

Push to GitHub, import the repo in Vercel, add the same two env vars, and deploy. Then add your
production URL (and `https://yourdomain/auth/callback`) to Supabase's Auth redirect URLs.
Before public launch, set up a custom SMTP sender in Supabase (Resend works well); the built-in
email sender is heavily rate-limited.

## Where things live

| Path | What it does |
|---|---|
| `src/config/app.ts` | App name and categories. Rename the product here. |
| `supabase/migrations/` | Versioned database schema: tables, row-level security, `.edu` signup guard, photo storage. |
| `src/proxy.ts` | Keeps sessions fresh and sends signed-out users to `/login`. |
| `src/app/page.tsx` | Landing page (signed out) and campus feed with search and category filters. |
| `src/app/sell/` | Create a listing with photos. |
| `src/app/listings/[id]/` | Listing page: message seller, mark sold, report. |
| `src/app/messages/` | Inbox and realtime chat. |

## Schools

Schools are rows in `public.campuses`, matched to students by email domain. A `.edu` school that isn't
listed is added automatically at its first sign-up, named after its domain. To give it a proper name, edit
its `name` in the Supabase dashboard.

## Reviewing reports

Reports are stored in the `reports` table and visible only from the Supabase dashboard for now.
See the [moderation runbook](docs/MODERATION.md) for how to review reports, remove listings, ban users
and handle account deletion requests.

## Suggested next steps

1. Profile page so students can set a display name (default is "Student ab12").
2. Email notification on new message.
3. Admin view for reports and removing listings.
4. Wishlist / saved searches, and game-day mode for tickets and parking.
5. Optional: in-app payments (Stripe) once there is real demand. Skipped on purpose for v1.
