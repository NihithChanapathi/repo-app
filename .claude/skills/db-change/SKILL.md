---
name: db-change
description: Guide a Supabase database change (new table, column, policy, function or index) through a versioned migration with row-level security, explaining the SQL to a beginner. Use whenever the user wants to change the database schema or RLS policies.
argument-hint: "[what to change, e.g. add a favorites table]"
disable-model-invocation: true
---

# Database change

This app stores private data (profiles, conversations, messages) and limits selling to the user's own school.
**Row-level security (RLS) is what keeps one student from reading another's messages.** CONTRIBUTING.md requires
RLS on every table. Treat that as non-negotiable.

The user is a beginner: explain each SQL statement in one plain sentence.

## 1. Understand the current schema

- Read every file in `supabase/migrations/` in order. Today the main one is `*_initial_schema.sql`, with tables
  `campuses`, `profiles`, `listings`, `conversations`, `messages`, `reports`, the helper functions
  `my_campus()` and `handle_new_user()`, and storage policies for listing images.
- If the Supabase MCP tools are available, compare with the live database (`list_tables`, `list_migrations`).
  That access is **read-only**; it cannot apply changes.

Explain in 2-3 sentences how the change fits in.

## 2. Create the migration file

```bash
supabase migration new <short_snake_case_name>
```

Explain: this creates an empty, timestamped file in `supabase/migrations/`. Migrations run in order, so the
history of the database is in git, like code. **Never edit a migration that has already been applied**;
always add a new one.

## 3. Write the SQL

Write it into the new file. Every new table must have, in the same migration:

1. `alter table public.<table> enable row level security;`
2. One policy per action that is allowed (`select`, `insert`, `update`, `delete`). With RLS on, any action
   without a policy is denied, and that is the safe default.
3. Policies that use `auth.uid()` to tie rows to the signed-in user, and `public.my_campus()` where data must stay within a campus.
4. Foreign keys with a deliberate `on delete` behavior.

Also check:

- `security definer` functions always `set search_path = public` (as the existing ones do).
- No policy uses `using (true)` on private data. That is only fine for public lookup data like `campuses`.
- `update` policies have both `using` (which rows you may change) and `with check` (what you may change them to).

Walk the user through the SQL statement by statement.

## 4. Review security

Run the `rls-reviewer` agent on the new migration and fix anything it reports before continuing.

## 5. Test locally (if Docker is running)

```bash
supabase start
supabase db reset
```

Explain: this starts a local copy of Supabase and rebuilds it from all migrations, so mistakes show up here
instead of in the real database. If Docker is not available, say so and skip this step. Do not push untested SQL.

## 6. Update app code and types

Find the places in `src/` that query the affected tables (`grep -rn 'from("<table>")' src`) and update them.

## 7. Applying to the real database

**Do not run `supabase db push` yourself.** It changes the live database every user depends on. Explain
what it would do and let the user run it after the pull request is reviewed and merged.

## 8. PR notes

Draft the "Database or security changes" part of the PR description: what changed, which policies were
added or changed, and who can now read and write what.
