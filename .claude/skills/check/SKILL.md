---
name: check
description: Run the same checks CI runs (lint, typecheck, tests, build) plus a secrets check, then explain any failure in beginner-friendly terms. Use before opening or updating a pull request, or when the user asks whether everything works.
---

# Pre-PR check

These are the same four checks `.github/workflows/ci.yml` runs on every pull request, in the same order.
Passing them locally means CI should pass too.

The user is a beginner. Report results simply and explain any failure without jargon.

## 1. Run the checks

Run each one, even if an earlier one fails, so the user sees everything at once:

| Step | Command | What it checks |
|---|---|---|
| Lint | `npm run lint` | Code style and common mistakes (ESLint) |
| Typecheck | `npm run typecheck` | TypeScript types: are values used the way their types say? |
| Test | `npm test` | Vitest unit tests in `src/**/*.test.ts` |
| Build | `npm run build` | Next.js can compile the whole app for production |

The build needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. If `.env.local` is missing,
run it the way CI does:
`NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co NEXT_PUBLIC_SUPABASE_ANON_KEY=ci-placeholder-key npm run build`

## 2. Secrets check

- `git status --short` and `git diff --cached --name-only`: make sure no `.env*` file other than `.env.example` is staged or tracked.
- Search the diff against main (`git diff main...HEAD`) for things that look like keys: `service_role`, `sk_live`, `eyJhbGci`, `-----BEGIN`.
  Report any hit **without printing the value**.

## 3. Report

Show a table, matching the PR template checklist:

| Check | Result |
|---|---|
| `npm run lint` | ✅ / ❌ |
| `npm run typecheck` | ✅ / ❌ |
| `npm test` | ✅ / ❌ |
| `npm run build` | ✅ / ❌ |
| No secrets or `.env.local` | ✅ / ❌ |

For each ❌:

1. **What failed:** the file and line, quoted briefly.
2. **What it means:** one or two plain sentences (e.g. "TypeScript thinks this could be `null`, but the code uses it as if it is always a string").
3. **How to fix it:** the fix, and offer to apply it. Do not change files without asking.

If everything passes, say the branch is ready for a pull request and remind them to fill in the PR template.
