import type { Metadata } from "next";
import Link from "next/link";
import { APP_NAME } from "@/config/app";
import { LEGAL_CONTACT, LegalList, LegalPage, LegalSection } from "@/components/LegalPage";

// DRAFT: this text is a starting point written by the team, not legal advice. Have it
// reviewed by someone qualified (for example your university's student legal services)
// before relying on it, and replace every [placeholder] in src/components/LegalPage.tsx.

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The rules for using ${APP_NAME}, the student marketplace.`,
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro={
        <>
          These terms explain the rules for using {APP_NAME}. By signing in or using the site you
          agree to them. If you don&apos;t agree, please don&apos;t use {APP_NAME}.
        </>
      }
    >
      <LegalSection title="Who can use Repo">
        <p>
          {APP_NAME} is only for current students at NC State, UNC Chapel Hill and Duke. You must
          sign in with your own campus email address and must not share your account or sign in as
          someone else. You only see listings from your own campus.
        </p>
      </LegalSection>

      <LegalSection title="We are not part of your deal">
        <p>
          {APP_NAME} is a place for students to find each other. We don&apos;t own, sell, inspect or
          ship anything listed, we don&apos;t handle payments, and we are not a party to any
          agreement between buyers and sellers. Any deal you make is between you and the other
          student, and you are responsible for it, including any taxes or school rules that apply.
        </p>
      </LegalSection>

      <LegalSection title="What you can't list">
        <p>Don&apos;t post, sell or ask for:</p>
        <LegalList>
          <li>anything illegal, stolen, counterfeit or recalled;</li>
          <li>weapons, alcohol, tobacco or vaping products, drugs or drug paraphernalia;</li>
          <li>
            tickets or passes resold above the price allowed by law, by the venue or by your
            school, or that the issuer doesn&apos;t allow to be transferred;
          </li>
          <li>subleases your lease or housing office doesn&apos;t allow;</li>
          <li>academic work, exam answers or other services that break academic integrity rules;</li>
          <li>adult content, or anything hateful, harassing or threatening;</li>
          <li>photos or listings that aren&apos;t yours or that mislead about what you&apos;re selling.</li>
        </LegalList>
        <p>Be honest in listings and messages, and treat other students with respect. No spam or scams.</p>
      </LegalSection>

      <LegalSection title="Staying safe">
        <LegalList>
          <li>Meet in busy, public places on campus, ideally during the day.</li>
          <li>Inspect items before you pay. Never pay for tickets or passes before the transfer is verified.</li>
          <li>Keep conversations in {APP_NAME} messages until you&apos;re comfortable.</li>
          <li>Don&apos;t share passwords, bank details or other sensitive information.</li>
          <li>
            If something feels wrong, walk away and report the listing. In an emergency, contact
            campus police or call 911.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Moderation and removal">
        <p>
          Anyone can report a listing. We may review reports and may remove listings, messages or
          accounts that break these terms or that we believe put students at risk, at any time and
          without notice. We may also cooperate with your school or law enforcement when required.
        </p>
      </LegalSection>

      <LegalSection title="Your content">
        <p>
          You keep ownership of what you post. You give {APP_NAME} permission to store and show it to
          other students so the site can work. You can remove your listings at any time.
        </p>
      </LegalSection>

      <LegalSection title="No warranty">
        <p>
          {APP_NAME} is a student project provided &quot;as is&quot;, without warranties of any kind.
          We don&apos;t guarantee that the site will always be available or error-free, or that
          listings or users are accurate, safe or legitimate. To the fullest extent allowed by law,
          {" "}{APP_NAME} and the students who run it are not liable for any loss or harm that comes from
          using the site or from deals between users.
        </p>
      </LegalSection>

      <LegalSection title="Changes and contact">
        <p>
          We may update these terms. If we make important changes we&apos;ll update the date above,
          and continuing to use {APP_NAME} means you accept the new terms. Questions? Contact us at{" "}
          {LEGAL_CONTACT}. How we handle your data is described in our{" "}
          <Link href="/privacy" className="underline hover:text-neutral-900">Privacy Policy</Link>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
