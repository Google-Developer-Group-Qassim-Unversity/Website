"use client"

import { useClerk } from "@clerk/nextjs"

/** Opens Clerk's own panel: password, connected accounts, photo and devices. */
export function useAccountPanel() {
  const { openUserProfile } = useClerk()
  return () =>
    openUserProfile({
      // The website has no Apple web credentials, so "Connect account" must not offer Apple (see app/user-profile).
      appearance: { elements: { menuItem__connectedAccounts: { "&:has(.cl-providerIcon__apple)": { display: "none" } } } },
    })
}
