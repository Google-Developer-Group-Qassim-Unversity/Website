const QU_SYNTHETIC_EMAIL = /^\d{9}@qu\.edu\.sa$/i

export interface PersonalSignInExternalAccountShape {
  provider?: string | null
  emailAddress?: string | null
  verification?: { status?: string | null } | null
}

export interface PersonalSignInEmailShape {
  emailAddress?: string | null
  verification?: { status?: string | null; strategy?: string | null } | null
}

export interface PersonalSignInUserShape {
  emailAddresses?: ReadonlyArray<PersonalSignInEmailShape> | null
  primaryEmailAddress?: { emailAddress?: string | null } | null
  externalAccounts?: ReadonlyArray<PersonalSignInExternalAccountShape> | null
}

export type PersonalSignInStatus = "needs_google" | "google_connected" | "other"

function isVerifiedPersonalGoogle(acc: PersonalSignInExternalAccountShape): boolean {
  if (acc.provider !== "google") return false
  if (acc.verification?.status !== "verified") return false
  const email = (acc.emailAddress ?? "").trim().toLowerCase()
  if (email.endsWith("@qu.edu.sa")) return false
  return true
}

/**
 * Classifies how the signed-in user currently logs in so the profile page can
 * explain connecting a personal Google account before a `@qu.edu.sa` email
 * expires, or confirm that a verified personal Google sign-in is already connected.
 */
export function getPersonalSignInStatus(
  user: PersonalSignInUserShape | null | undefined,
): PersonalSignInStatus {
  if (!user) return "other"

  const hasGoogle = (user.externalAccounts ?? []).some(isVerifiedPersonalGoogle)
  if (hasGoogle) return "google_connected"

  const primaryEmail = user.primaryEmailAddress?.emailAddress ?? ""
  if (QU_SYNTHETIC_EMAIL.test(primaryEmail)) return "needs_google"

  return "other"
}

// How a member proves an address is theirs. Matches Backend's app/services/clerk_api.py.
const PROVEN_STRATEGY = /^(email_code|email_link|reset_password_email_code|from_oauth_.+)$/

/**
 * Whether the university email is the only way into the account: no personal Google, no Apple, and no
 * personal address they proved. Backend decides who gets the reminder email the same way.
 */
export function hasOnlyUniversitySignIn(user: PersonalSignInUserShape | null | undefined): boolean {
  if (!user || getPersonalSignInStatus(user) !== "needs_google") return false
  if ((user.externalAccounts ?? []).some((account) => account.provider === "apple")) return false
  return !(user.emailAddresses ?? []).some(
    ({ emailAddress, verification }) =>
      verification?.status === "verified" &&
      PROVEN_STRATEGY.test(verification.strategy ?? "") &&
      !(emailAddress ?? "").trim().toLowerCase().endsWith("@qu.edu.sa"),
  )
}
