/**
 * iOS Universal Links configuration for `gdg-q.com`, matching `gdg-app/app.json`
 * (`expo.ios.appleTeamId` and `expo.ios.bundleIdentifier`).
 */

export const IOS_TEAM_ID = "7NN7W24VXR"
export const IOS_BUNDLE_ID = "com.gdgq.app"
export const IOS_APP_ID = `${IOS_TEAM_ID}.${IOS_BUNDLE_ID}`

export interface AppleAppSiteAssociationComponent {
  readonly "/": string
  readonly exclude?: boolean
  readonly comment?: string
}

export interface AppleAppSiteAssociation {
  readonly applinks: {
    readonly apps: readonly string[]
    readonly details: readonly {
      readonly appIDs: readonly string[]
      readonly components: readonly AppleAppSiteAssociationComponent[]
    }[]
  }
}

/**
 * Apple App Site Association (AASA) payload served at
 * `/.well-known/apple-app-site-association` (and `/apple-app-site-association`).
 *
 * Exclusions come first because iOS evaluates `components` top-to-bottom and
 * stops at the first match. Embedded Google Form pages stay in the browser;
 * event pages (`/events/:id`) and attendance QR check-in links
 * (`/events/:id/attendance?token=...`) open the iOS app when installed.
 */
export function buildAppleAppSiteAssociation(): AppleAppSiteAssociation {
  return {
    applinks: {
      apps: [],
      details: [
        {
          appIDs: [IOS_APP_ID],
          components: [
            {
              "/": "/events/*/form",
              exclude: true,
              comment: "Keep embedded Google Form pages in the browser.",
            },
            {
              "/": "/events/*/form/*",
              exclude: true,
              comment: "Keep embedded Google Form subpaths in the browser.",
            },
            {
              "/": "/events/*",
              comment: "Open event pages and attendance QR check-in links in the iOS app.",
            },
          ],
        },
      ],
    },
  }
}

/**
 * Canonical `app-argument` URL for Apple's Smart App Banner on an event page,
 * or `undefined` when `id` is not a positive numeric event ID.
 */
export function eventAppArgument(baseUrl: string, id: string | number): string | undefined {
  const raw = String(id).trim()
  if (!/^[1-9]\d{0,8}$/.test(raw)) return undefined
  return `${baseUrl.replace(/\/+$/, "")}/events/${raw}`
}
