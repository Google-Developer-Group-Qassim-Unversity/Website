const QU_SYNTHETIC_EMAIL = /^\d{9}@qu\.edu\.sa$/i

export interface PersonalSignInUserShape {
  primaryEmailAddress?: { emailAddress?: string | null } | null
  externalAccounts?: ReadonlyArray<{ provider?: string | null; emailAddress?: string | null }> | null
}

export type PersonalSignInStatus = "needs_google" | "google_connected" | "other"

/**
 * Classifies how the signed-in user currently logs in so the profile page can
 * explain connecting a personal Google account before a `@qu.edu.sa` email
 * expires, or confirm that a Google sign-in is already connected.
 */
export function getPersonalSignInStatus(
  user: PersonalSignInUserShape | null | undefined,
): PersonalSignInStatus {
  if (!user) return "other"

  const hasGoogle = (user.externalAccounts ?? []).some((acc) => acc.provider === "google")
  if (hasGoogle) return "google_connected"

  const primaryEmail = user.primaryEmailAddress?.emailAddress ?? ""
  if (QU_SYNTHETIC_EMAIL.test(primaryEmail)) return "needs_google"

  return "other"
}
