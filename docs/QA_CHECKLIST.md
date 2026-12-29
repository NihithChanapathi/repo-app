# QA checklist

Run this on **production** with a real phone before beta (#25) and again before launch. You need two accounts
on **different campuses** (e.g. an `@ncsu.edu` and an `@unc.edu` address) for the cross-school checks. A friend's
account works.

File a GitHub Issue (Bug report template) for anything that fails, with the step number and a screenshot.

## 1. Signed out

- [ ] 1.1 Home page loads and looks right on the phone (no sideways scrolling, text readable).
- [ ] 1.2 Footer links to Terms and Privacy open while signed out.
- [ ] 1.3 Visiting `/sell` or `/messages` signed out sends you to the login page.
- [ ] 1.4 A made-up URL (e.g. `/nope`) sends you to login when signed out, and shows the friendly 404 page when signed in.
- [ ] 1.5 Sharing the home URL in iMessage or another chat shows a link preview with the Repo name and image.

## 2. Sign in

- [ ] 2.1 Creating an account with a non-school email (e.g. gmail) or a short password is rejected with a clear message.
- [ ] 2.2 A school email gets a confirmation email within a minute, and the sender looks legitimate (your domain, not Supabase).
- [ ] 2.3 The link or code works on the **live site** (not localhost), and you finish signed in with the name you chose.
- [ ] 2.4 Opening the same link a second time doesn't sign you in again (expected) and shows a helpful error.
- [ ] 2.5 You can sign out from the profile page and sign back in with your password. A wrong password shows a clear message.
- [ ] 2.6 "Reset your password" sends an email, and the new password works while the old one doesn't.
- [ ] 2.7 **Stranger's password (security):** create an account and don't open the email. In a private window, sign up again with
      the same address and a different password. Open the newest email but close the tab before saving a password. Neither
      password may work until you reset it.

## 3. Profile

- [ ] 3.1 `/profile` shows your email and the correct school.
- [ ] 3.2 Changing the display name works, and it shows on your listings.
- [ ] 3.3 An empty name or one over 50 characters is rejected with a clear message.

## 4. Selling

- [ ] 4.1 Post a listing with 2+ photos taken with the phone camera.
- [ ] 4.2 A non-image file or a photo over 5 MB is rejected with a clear message.
- [ ] 4.3 The listing appears in the school feed with its photo.
- [ ] 4.4 Mark as sold: the badge shows, and the listing leaves the active feed. Relist works.
- [ ] 4.5 Delete removes it from the feed.

## 5. Buying and messaging (two accounts, **same** campus)

- [ ] 5.1 Account B sees Account A's listing and taps "Message seller".
- [ ] 5.2 Messages appear on both sides without refreshing (realtime).
- [ ] 5.3 Tapping "Message seller" twice doesn't create two chats.
- [ ] 5.4 The inbox lists the conversation with the other person's display name.

## 6. Other schools (two accounts, **different** campuses)

- [ ] 6.1 The UNC account's home page shows UNC listings only. Picking NC State, or all schools, shows the others.
- [ ] 6.2 The UNC account can message an NC State seller, and both see each other's names.
- [ ] 6.3 Once the NC State listing is sold or removed, the UNC account gets the 404 page for it.
- [ ] 6.4 A listing posted by the UNC account always goes up under UNC.
- [ ] 6.5 An address at a school we've never had (any `.edu`) can create an account.

## 7. Reporting and moderation

- [ ] 7.1 Report a listing. The "Thanks" message shows.
- [ ] 7.2 The report appears in Supabase using the query in [MODERATION.md](MODERATION.md).
- [ ] 7.3 Following the runbook to remove the listing hides it from the feed.

## 8. Sign out and errors

- [ ] 8.1 Sign out returns you to the home page, and the back button doesn't show private pages.
- [ ] 8.2 Turn on airplane mode and try to load a page. Turn it off and retry. The app recovers.

## 9. Behind the scenes (Claude can check these)

- [ ] 9.1 Security headers present on production (`curl -I`).
- [ ] 9.2 No errors in Vercel runtime logs during the QA run.
- [ ] 9.3 Supabase Security Advisor shows no critical warnings.
- [ ] 9.4 The keep-alive GitHub Action has run successfully in the last 24 hours.
