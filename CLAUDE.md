@AGENTS.md

# Repo: guidance for Claude Code

Repo is a student marketplace. Students sign in with a campus `.edu` email and sell at their own school.
They see their own school's listings first and can browse active listings at other schools.
Stack: Next.js 16 (App Router, TypeScript, Tailwind 4), Supabase (Postgres, Auth, Storage, Realtime), and Vercel.
See `README.md` for setup and a map of the code, and `CONTRIBUTING.md` for team rules. Don't repeat them here; follow them.

## Who you're working with

The team includes beginner CS students who are learning as they build. Explain what you're doing and why in plain
language, define jargon the first time it comes up, and verify that things work instead of assuming. When a step needs
a human (dashboard settings, signing in, `supabase db push`), say so clearly and don't work around it.

## Commands

```bash
npm run dev         # local dev server at http://localhost:3000
npm run lint        # ESLint
npm run typecheck   # next typegen && tsc --noEmit
npm test            # Vitest, src/**/*.test.ts
npm run build       # production build. Needs NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY (CI uses placeholders)
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, test and build on every PR. `/check` runs the same checks locally.

## Workflow

- Never commit to `main`. Branch from an up-to-date `main` using the prefixes in CONTRIBUTING.md, keep PRs small,
  and fill in `.github/pull_request_template.md`. `/start-task` walks through this.
- Commit messages: `type: short summary` (`feat`, `fix`, `docs`, `chore`, `test`, `refactor`).
- Merging to `main` deploys to **production** on Vercel automatically. Every PR gets a preview deployment, which
  requires a Vercel login to view.

## Database (Supabase)

Row-level security is what keeps students' data private. Treat it as the most sensitive part
of the codebase.

- Schema changes go in a **new** migration (`supabase migration new <name>`). Never edit one that has already been applied.
  `/db-change` walks through the process.
- Every table needs RLS enabled and explicit policies. Selling only at your own school relies on `public.my_campus()`, which reads
  `profiles.campus_id`, so users must never be able to write that column. Column privileges allow users to update
  only `display_name`.
- Run the `rls-reviewer` agent on any migration or Supabase query change before opening the PR.
- `src/config/app.test.ts` checks that categories in `src/config/app.ts` match the SQL. Update both together.
- Don't run `supabase db push` yourself. A human runs `supabase db push --linked` after the PR is merged. Merging alone
  doesn't change the live database.
- The Supabase MCP server (`.mcp.json`) is read-only. Use it to check the live schema and verify migrations after they're pushed.

## Secrets and keys

- Only the public anon key is used (`NEXT_PUBLIC_SUPABASE_ANON_KEY`). It's safe in the browser because RLS enforces access.
- Never add the service-role key to the app or the repo, never commit `.env*` files (except `.env.example`), and
  never print secret values in output.

## Skills and agents in this repo

| Name | Kind | Use it to |
|---|---|---|
| `/start-task` | skill | start work: branch, Issue, plan |
| `/check` | skill | run CI's checks locally and explain failures |
| `/db-change` | skill | make a migration safely |
| `/explain` | skill | get a beginner-friendly walkthrough of code or a concept |
| `frontend-design` | skill (third-party) | choose a distinctive look when building or changing UI |
| `web-design-guidelines` | skill (third-party) | review UI code for accessibility and UX problems |
| `emil-design-eng` | skill (third-party) | decide on and polish motion and small interaction details |
| `test-writer` | agent | write Vitest tests for new logic |
| `rls-reviewer` | agent | do a read-only security review of migrations and queries |
