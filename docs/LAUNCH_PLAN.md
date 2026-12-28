# Launch plan: Repo goes public by January 10, 2027

Every task is a GitHub Issue in the [Public launch milestone](https://github.com/NihithChanapathi/repo-app/milestone/1).
Labels: **`needs-you`** means a human has to do it (dashboard, purchase, sign-in, decision, review).
**`claude`** means Claude can do it end to end. **`launch-blocker`** means it must be done before going public.

## Where things stand (Dec 28)

Done:

- App is live at https://repo-app-omega.vercel.app. Push to `main` deploys production, and PRs get preview deployments.
- Database security fixes are applied to production: campus lock, campus-only profiles and photos, stricter
  reports, upload limits, and display-name rules.
- Supabase Auth Site URL now points at the Vercel URL (the localhost redirect bug is fixed).
- Claude Code setup: Supabase and Vercel MCP servers, skills (`/start-task`, `/check`, `/db-change`, `/explain`),
  agents (`rls-reviewer`, `test-writer`), and a shared `CLAUDE.md`.
- Claude's launch PRs were merged on Dec 28, except Terms and Privacy (see below).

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

## Claude's pull requests

Merged on Dec 28: Next.js 16.4.5 (#30), error pages (#31), security headers (#34), keep-alive (#35), profile page (#33),
private photos (#37), moderator lock (#40), link previews (#36), moderation runbook (#38), and this plan (#29).

Still to finish:

- **Terms and Privacy ([#32](https://github.com/NihithChanapathi/repo-app/pull/32)):** read the drafts and replace `[contact email]`, then merge.
- **Keep-alive (#17):** the daily run fails until both secrets exist. Run `gh secret set SUPABASE_URL` and
  `gh secret set SUPABASE_ANON_KEY`, then test it with `gh workflow run supabase-keepalive.yml`.
- **Database (#24):** private photos (#11) and the moderator lock (#39) only take effect after
  `git checkout main && git pull && supabase db push --linked`.
- **Security headers (#12):** chat and photo upload still need a signed-in test, watching the browser console for CSP errors.

## Daily goals

The domain is the bottleneck: sign-in emails depend on it, and DNS changes can take a day or more.

| Day | Goal for the day | Tasks |
|---|---|---|
| **Mon Dec 28** | Claude's PRs merged | Done, except Terms and Privacy. |
| **Tue Dec 29** | Unblock everything else | Add the keep-alive secrets (#17). Run `supabase db push --linked` (#24) and ask Claude to verify. Turn on Confirm email (#19). Buy the domain and connect it to Vercel (#20). Decide plans (#26). |
| **Wed Dec 30** | Start email setup | Create the Resend account and add its DNS records (#21). Read the legal drafts and merge #32 (#15). |
| **Thu Dec 31** | Email and domain finished | Finish SMTP in Supabase (#21). Point Auth at the domain and update the email templates (#22). Verify sign-in (#23). |
| Fri Jan 1 | Holiday / buffer | Extra time for DNS if it needs it. |
| **Sat Jan 2** | QA pass | Run the phone checklist (#25) and file a bug issue for each problem. |
| **Sun Jan 3** | Fix QA bugs | Claude fixes. You review and merge. |
| **Mon Jan 4** | Beta starts | Invite 5–10 students across the three campuses (#27). |
| **Tue Jan 5 – Thu Jan 7** | Beta feedback | Turn feedback into issues. Claude fixes. You merge daily. |
| **Fri Jan 8** | Final check | All launch blockers closed. Run the QA checklist once more on production. |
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
