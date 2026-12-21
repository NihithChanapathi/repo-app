import type { Metadata } from "next";
import { APP_NAME } from "@/config/app";
import { LEGAL_CONTACT, LegalList, LegalPage, LegalSection } from "@/components/LegalPage";

// DRAFT: this text is a starting point written by the team, not legal advice. It describes
// what the code does today (see supabase/migrations and src/). If you add analytics, email
// notifications or new data, update this page in the same pull request. Have it reviewed
// before relying on it, and replace every [placeholder] in src/components/LegalPage.tsx.

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `What data ${APP_NAME} collects and how it is used.`,
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <>
          This policy explains what information {APP_NAME} collects, why, who can see it, and how
          you can have it deleted. We collect only what the marketplace needs to work.
        </>
      }
    >
      <LegalSection title="What we collect">
        <LegalList>
          <li>
            <strong>Your campus email address.</strong> You sign in with a one-time link sent to
            your .edu email. We use the email domain to work out your campus.
          </li>
          <li>
            <strong>Your campus and display name.</strong> Your campus is set from your email
            domain and can&apos;t be changed. Your display name starts as a generated one (for example
            &quot;Student 1a2b&quot;) and you can change it on your profile page. It never includes
            your email unless you type it in.
          </li>
          <li>
            <strong>Listings and photos.</strong> The title, description, price, category, status and
            photos of anything you post.
          </li>
          <li>
            <strong>Messages.</strong> The messages you send and receive about listings, and which
            listing each conversation is about.
          </li>
          <li>
            <strong>Reports.</strong> If you report a listing, we store the listing, your account and
            the reason you gave.
          </li>
          <li>
            <strong>Sign-in cookies.</strong> We set cookies that keep you signed in. They are
            needed for the site to work. We don&apos;t use advertising or tracking cookies.
          </li>
          <li>
            <strong>Technical logs.</strong> Our hosting and database providers keep standard
            logs (such as IP address, browser type and time of request) to run and secure their
            services.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="How we use it">
        <p>
          Only to run {APP_NAME}: to sign you in, show you your campus&apos;s listings, let you post
          and message other students, review reports and keep the site safe. We don&apos;t show ads,
          and we don&apos;t sell or rent your information to anyone.
        </p>
      </LegalSection>

      <LegalSection title="Who can see it">
        <LegalList>
          <li>
            Students on your campus can see your active listings and your display name. Students on
            other campuses can&apos;t see them in the app.
          </li>
          <li>
            Listing photos are stored privately. The site shows them to signed-in students on your
            campus through temporary links that expire after about an hour. Anyone a student shares
            one of those links with can view the photo until it expires, so don&apos;t put personal
            information in photos.
          </li>
          <li>Messages are visible only to the two students in the conversation.</li>
          <li>Your email address isn&apos;t shown to other students.</li>
          <li>
            The students who run {APP_NAME} can access data when needed to operate the site, review
            reports or respond to a legal request.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Service providers">
        <p>We use a small number of providers to run the site, who process data on our behalf:</p>
        <LegalList>
          <li>
            <strong>Supabase</strong> for our database, sign-in (including sending sign-in emails)
            and photo storage.
          </li>
          <li>
            <strong>Vercel</strong> for hosting the website.
          </li>
        </LegalList>
        <p>We may also share information if required by law or to protect someone&apos;s safety.</p>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <p>
          We keep your information while your account exists. When you mark a listing as sold or
          remove it, it stops appearing to other students, but it (and its photos) stays stored
          with your account. When your account is deleted, your profile, listings, conversations,
          messages and reports are deleted with it, and we delete your listing photos. Backups and provider logs may keep copies for a
          limited time before they expire.
        </p>
      </LegalSection>

      <LegalSection title="Your choices and deleting your account">
        <p>
          You can mark your listings as sold or remove them at any time. To delete your account
          and its data, to have specific listings or photos permanently deleted, or to ask what
          information we hold about you, email{" "}
          {LEGAL_CONTACT} from your campus email address. We&apos;ll confirm when it&apos;s done.
        </p>
      </LegalSection>

      <LegalSection title="Security and age">
        <p>
          Access to data is enforced by database security rules so students only reach what
          they&apos;re allowed to. No system is perfectly secure, so please use {APP_NAME} with care.
          {" "}{APP_NAME} is meant for university students and isn&apos;t intended for children under 13.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>
          If we change this policy we&apos;ll update the date above. Questions? Contact us at{" "}
          {LEGAL_CONTACT}.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
