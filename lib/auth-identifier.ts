export function asUniversityEmail(value: string): string | null {
  const universityId = value.trim()
  return /^\d{9}$/.test(universityId) ? `${universityId}@qu.edu.sa` : null
}

/**
 * The step after an identifier was sent to Clerk. When the request never reaches Clerk it reports no error and leaves
 * the attempt without an id: that is a lost connection, not an account that needs another sign-in method.
 */
export function firstSignInStep(attempt: {
  id?: string
  supportedFirstFactors: readonly { strategy: string }[]
}): 'password' | 'email_code' | 'unsupported' | 'no-response' {
  if (!attempt.id) return 'no-response'
  const has = (strategy: string) => attempt.supportedFirstFactors.some(item => item.strategy === strategy)
  return has('password') ? 'password' : has('email_code') ? 'email_code' : 'unsupported'
}
