const OPEN_BEFORE_ONBOARDING = [
  // The form itself: redirecting it to itself would loop. Its layout sends people away once they are onboarded.
  /^\/onboarding/i,
  // Data, not pages: the browser follows a redirect and gets the form's HTML where it expects JSON. Each route
  // checks its own caller.
  /^\/api(\/|$)/i,
  // The policies and the support page: the member app links to them from its welcome and settings screens, and the
  // store listings link to them.
  /^\/(privacy|terms|support)\/?$/i,
  // `/app` sends a phone to the member app's store: anyone who opens the link gets there, onboarded or not.
  /^\/app\/?$/i,
]

/** Whether a signed-in visitor who has not finished onboarding is sent to the form instead of this path. */
export function requiresOnboarding(pathname: string): boolean {
  return !OPEN_BEFORE_ONBOARDING.some(path => path.test(pathname))
}
