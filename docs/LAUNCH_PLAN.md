# Launch plan: Repo goes public by January 10, 2027

Every task is a GitHub Issue in the [Public launch milestone](https://github.com/NihithChanapathi/repo-app/milestone/1).
Labels: **`needs-you`** means a human has to do it (dashboard, purchase, sign-in, decision, review).
**`claude`** means Claude can do it end to end. **`launch-blocker`** means it must be done before going public.

## Where things stand (Dec 20)

Done:

- App is live at https://repo-app-omega.vercel.app. Push to `main` deploys production, and PRs get preview deployments.
- Database security fixes are applied to production: campus lock, campus-only profiles and photos, stricter
  reports, upload limits, and display-name rules.
- Supabase Auth Site URL now points at the Vercel URL (the localhost redirect bug is fixed).
- Claude Code setup: Supabase and Vercel MCP servers, skills (`/start-task`, `/check`, `/db-change`, `/explain`),
  agents (`rls-reviewer`, `test-writer`), and a shared `CLAUDE.md`.

## All tasks

| # | Task | Who | Blocker |
|---|---|---|---|
| [#10](https://github.com/NihithChanapathi/repo-app/issues/10) | Upgrade Next.js for security advisory | Claude | ✅ |
| [#11](https://github.com/NihithChanapathi/repo-app/issues/11) | Make listing photos private (signed URLs) | Claude, then you run `db push` | ✅ |
| [#12](https://github.com/NihithChanapathi/repo-app/issues/12) | Add security headers | Claude | ✅ |
| [#13](https://github.com/NihithChanapathi/repo-app/issues/13) | Profile page: edit display name | Claude | |
| [#14](https://github.com/NihithChanapathi/repo-app/issues/14) | Add 404 and error pages | Claude | ✅ |
| [#15](https://github.com/NihithChanapathi/repo-app/issues/15) | Terms of Service and Privacy Policy | Claude drafts, you review | ✅ |
| [#16](https://github.com/NihithChanapathi/repo-app/issues/16) | SEO and link previews | Claude | |
| [#17](https://github.com/NihithChanapathi/repo-app/issues/17) | Keep Supabase from pausing while inactive | Claude, then you add 2 secrets | ✅ |
| [#18](https://github.com/NihithChanapathi/repo-app/issues/18) | Moderation runbook | Claude | |
| [#39](https://github.com/NihithChanapathi/repo-app/issues/39) | Sellers can undo a moderator's removal | Claude, then you run `db push` | ✅ |
| [#19](https://github.com/NihithChanapathi/repo-app/issues/19) | Turn on "Confirm email" in Supabase Auth | You | ✅ |
| [#20](https://github.com/NihithChanapathi/repo-app/issues/20) | Choose and buy a domain, connect it to Vercel | You | ✅ |
| [#21](https://github.com/NihithChanapathi/repo-app/issues/21) | Set up custom SMTP for auth emails | You (Claude guides) | ✅ |
| [#22](https://github.com/NihithChanapathi/repo-app/issues/22) | Point Supabase Auth at the final domain | You | ✅ |
| [#23](https://github.com/NihithChanapathi/repo-app/issues/23) | Verify sign-in end to end on production | You, then Claude checks | ✅ |
| [#24](https://github.com/NihithChanapathi/repo-app/issues/24) | Apply pending migrations to production | You | ✅ |
| [#25](https://github.com/NihithChanapathi/repo-app/issues/25) | Full QA pass on a phone ([checklist](QA_CHECKLIST.md)) | You | ✅ |
| [#26](https://github.com/NihithChanapathi/repo-app/issues/26) | Decide hosting plans (Supabase and Vercel) | You | ✅ |
| [#27](https://github.com/NihithChanapathi/repo-app/issues/27) | Beta test with 5–10 students | You | |
| [#28](https://github.com/NihithChanapathi/repo-app/issues/28) | Launch | You | ✅ |

## Claude's pull requests (ready to merge)

All of them were tested **together** on Dec 20: no merge conflicts, lint and typecheck clean, 66 tests passing,
build passing, and 0 `npm audit` vulnerabilities. Merge them in this order with **Squash and merge**:

| Order | PR | Issue | Before or after merging |
|---|---|---|---|
| 1 | [#30](https://github.com/NihithChanapathi/repo-app/pull/30) Next.js 16.4.5 + `npm audit fix` | #10 | none |
| 2 | [#31](https://github.com/NihithChanapathi/repo-app/pull/31) 404 and error pages | #14 | none |
| 3 | [#34](https://github.com/NihithChanapathi/repo-app/pull/34) security headers | #12 | after the deploy, click through the site and check the browser console for CSP errors |
| 4 | [#35](https://github.com/NihithChanapathi/repo-app/pull/35) Supabase keep-alive | #17 | **before:** `gh secret set SUPABASE_URL` and `gh secret set SUPABASE_ANON_KEY`. **After:** `gh workflow run supabase-keepalive.yml` |
| 5 | [#33](https://github.com/NihithChanapathi/repo-app/pull/33) profile page | #13 | none |
| 6 | [#37](https://github.com/NihithChanapathi/repo-app/pull/37) private photos | #11 | migration (see below) |
| 7 | [#40](https://github.com/NihithChanapathi/repo-app/pull/40) moderator lock | #39 | migration (see below) |
| 8 | [#32](https://github.com/NihithChanapathi/repo-app/pull/32) Terms and Privacy | #15 | read the drafts. Set `LEGAL_CONTACT` before launch |
| 9 | [#36](https://github.com/NihithChanapathi/repo-app/pull/36) SEO and link previews | #16 | none |
| 10 | [#38](https://github.com/NihithChanapathi/repo-app/pull/38) moderation runbook | #18 | none |
| 11 | [#29](https://github.com/NihithChanapathi/repo-app/pull/29) this plan | — | none |

After #37 and #40 are merged, apply both migrations at once: `git checkout main && git pull && supabase db push --linked`.

## Daily goals

You're away **Wednesday Dec 23 through Tuesday Dec 29**. Anything that needs you, or needs time to settle (DNS,
the Supabase keep-alive), is scheduled before you leave.

| Day | Goal for the day | Tasks |
|---|---|---|
| **Sun Dec 20** | Plan set, Claude's PRs opened | Claude: #10–#18 as PRs. You: nothing more tonight. |
| **Mon Dec 21** | Merge the safe PRs and make the decisions | Merge PRs 1–5 from the table above (add the keep-alive secrets first). Turn on Confirm email (#19). Decide plans (#26). Pick a domain (#20). |
| **Tue Dec 22** | **Everything that has to happen before you leave** | Make sure the keep-alive (#35) is merged and has run once (**required**, or Supabase may pause). Merge PRs 6–11, then run `supabase db push --linked` (#24) and ask Claude to verify. Buy the domain and connect it to Vercel (#20). Create the Resend account and add its DNS records (#21) so they verify while you're away. |
| Wed Dec 23 – Tue Dec 29 | Away | Nothing required. The keep-alive runs daily and DNS verifies on its own. |
| **Wed Dec 30** | Email and domain finished | Finish SMTP in Supabase (#21). Point Auth at the domain and update the email templates (#22). Verify sign-in (#23). |
| **Thu Dec 31** | QA pass | Run the phone checklist (#25) and file a bug issue for each problem. |
| Fri Jan 1 | Holiday / buffer | |
| **Sat Jan 2 – Sun Jan 3** | Fix QA bugs | Claude fixes. You review and merge. |
| **Mon Jan 4** | Beta starts | Invite 5–10 students across the three campuses (#27). |
| **Tue Jan 5 – Thu Jan 7** | Beta feedback | Turn feedback into issues. Claude fixes. You merge daily. |
| **Fri Jan 8** | Final check | All launch blockers closed. Fill in the placeholders in the legal pages. Run the QA checklist once more on production. |
| **Sat Jan 9** | **Launch** (#28) | Announce to campus groups. Watch Vercel logs and Supabase. |
| Sun Jan 10 | Buffer and monitoring | Fix anything urgent. Winter break ends. |

## After every merge that touches `supabase/migrations/`

```bash
git checkout main && git pull
supabase db push --linked
```

Then ask Claude to verify the change on the live database. Merging alone doesn't change the live database.

## After launch (not blocking)

- Edit an existing listing
- Email notifications for new messages
- Vercel Web Analytics
- More campuses (`src/config/app.ts` plus a row in `public.campuses`)
