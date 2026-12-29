# Sign-up and password-reset emails

Students create an account with a name, school email and password, then prove they own the address by email.
The site supports two kinds of email, chosen by `AUTH_EMAIL_STYLE` in `src/config/app.ts`:

| Style | What the student does | Needs |
|---|---|---|
| `"link"` (now) | Opens a link **in the same browser** they signed up in | Nothing, it's Supabase's default |
| `"code"` (better) | Types a 6-digit code, on any device | The templates below |

Codes are better for school email: some mail systems open links automatically to scan them, which uses up the link.

## Settings to check in Supabase

1. Authentication → Sign In / Providers → Email: **Confirm email** on, minimum password length **10**.
2. Authentication → URL Configuration: Redirect URLs include `https://<your site>/auth/callback**`.
   The `**` matters because the link carries the next page after a `?`.

## Switch to codes

Supabase's free plan only lets newer projects edit email templates after custom SMTP is set up (issue #21), so do that first.

1. Authentication → Email Templates. Change **all three** templates below. Remove every `{{ .ConfirmationURL }}`.

   **Confirm sign up**, subject `Your Repo code: {{ .Token }}`:

   ```html
   <p>Your code to finish creating your Repo account:</p>
   <p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
   <p>Didn't ask for this? Ignore this email and don't share the code.</p>
   ```

   **Reset password** and **Magic link**, subject `Your Repo code: {{ .Token }}`:

   ```html
   <p>Your code to get back into your Repo account:</p>
   <p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
   <p>Didn't ask for this? Ignore this email and don't share the code.</p>
   ```

2. Change `AUTH_EMAIL_STYLE` to `"code"` in a small PR and merge it right after saving the templates.
3. Run section 2 of the [QA checklist](QA_CHECKLIST.md).
