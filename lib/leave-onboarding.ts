/**
 * Leaves /onboarding once the member is saved, with a full page load. A client-side push would not work: the logo
 * already prefetched `/` while the visitor was not onboarded, so Next.js cached the redirect back to /onboarding.
 */
export function leaveOnboarding(redirectUrl: string | null, location: Pick<Location, 'assign'> = window.location) {
  location.assign(redirectUrl ?? '/')
}
