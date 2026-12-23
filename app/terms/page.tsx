import { LegalLink, LegalList, LegalPage, LegalSection } from "@/components/legal-page"
import { CLUB_EMAIL, CLUB_EMAIL_HREF } from "@/lib/club-contact"

export const metadata = {
  title: "Terms of Service",
  description: "Read the GDG on Campus terms of service governing use of this site and its features.",
  alternates: {
    canonical: "/terms",
  },
}

export default function TermsOfServicePage() {
  return (
    <LegalPage lang="en" title="Terms of Service" subtitle="Last updated: September 3, 2026">
      <LegalSection title="Acceptance">
        <p>
          By creating an account or using this site, you agree to these terms. This platform is
          run by GDG Qassim as a community, non-commercial leaderboard for
          tracking member participation and points.
        </p>
      </LegalSection>
      <LegalSection title="Accounts">
        <LegalList>
          <li>You must provide accurate information when signing up.</li>
          <li>Each person may hold one account. Creating multiple accounts to inflate points is not allowed.</li>
          <li>You&apos;re responsible for keeping your sign-in credentials secure.</li>
        </LegalList>
      </LegalSection>
      <LegalSection title="Points and the leaderboard">
        <p>
          Points are awarded for participation according to the program&apos;s rules, which may
          change over time. Points have no cash value and cannot be exchanged, transferred, or
          redeemed for money. We may correct, adjust, or remove points in cases of error, fraud,
          or rule violations.
        </p>
      </LegalSection>
      <LegalSection title="Prohibited conduct">
        <LegalList>
          <li>Submitting false attendance, forms, or activity records.</li>
          <li>Impersonating another member or using someone else&apos;s university ID or email.</li>
          <li>Attempting to disrupt, abuse, or gain unauthorized access to the platform.</li>
        </LegalList>
      </LegalSection>
      <LegalSection title="Suspension and termination">
        <p>
          We may suspend or remove an account that violates these terms, including adjusting or
          zeroing out points obtained through prohibited conduct.
        </p>
      </LegalSection>
      <LegalSection title="Disclaimer">
        <p>
          This platform is provided as-is, run by student volunteers, with no warranty of
          uninterrupted or error-free operation. We aren&apos;t liable for any damages arising
          from your use of the site.
        </p>
      </LegalSection>
      <LegalSection title="Changes to these terms">
        <p>
          We may update these terms as the platform evolves. Continued use of the site after a
          change means you accept the updated terms.
        </p>
      </LegalSection>
      <LegalSection title="Contact">
        <p>
          Questions about these terms:{" "}
          <LegalLink href={CLUB_EMAIL_HREF}>{CLUB_EMAIL}</LegalLink>
        </p>
      </LegalSection>
    </LegalPage>
  )
}
