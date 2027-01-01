/** Clerk writes its messages in English only, so the ones people meet at sign-in have our own words in both languages. */
const MESSAGE_KEYS: Record<string, string> = {
  form_code_incorrect: "auth.entry.error.verifyCode",
  verification_expired: "auth.entry.error.expiredCode",
  verification_failed: "auth.entry.error.tooManyCodes",
  form_password_incorrect: "auth.entry.error.wrongPassword",
  form_password_or_identifier_incorrect: "auth.entry.error.wrongPassword",
  form_password_pwned: "auth.entry.error.passwordPwned",
  form_password_compromised: "auth.entry.error.passwordPwned",
  form_password_length_too_short: "auth.entry.error.passwordWeak",
  form_password_not_strong_enough: "auth.entry.error.passwordWeak",
  form_password_validation_failed: "auth.entry.error.passwordWeak",
  too_many_requests: "auth.entry.error.tooManyRequests",
  user_locked: "auth.entry.error.tooManyRequests",
}

/** The translation key for a failed Clerk call. An error we have no words for gets the caller's `fallback` key. */
export function clerkErrorKey(reason: unknown, fallback: string): string {
  const code = (reason as { errors?: { code?: string }[] } | null)?.errors?.[0]?.code
  return (code && MESSAGE_KEYS[code]) || fallback
}
