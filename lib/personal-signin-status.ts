const QU_SYNTHETIC_EMAIL = /^\d{9}@qu\.edu\.sa$/i

export interface PersonalSignInExternalAccountShape {
  provider?: string | null
  emailAddress?: string | null
  verification?: { status?: string | null } | null
}

export interface PersonalSignInUserShape {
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
