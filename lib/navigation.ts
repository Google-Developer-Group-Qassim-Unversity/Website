import { Award, BadgeHelp, BookOpen, CalendarDays, Home, Layout, type LucideIcon, Shapes, Trophy, Wallet } from "lucide-react"

export interface NavItem {
  href: string
  labelKey: string
  /** One line under the name in the panel, saying what the page is. */
  hintKey?: string
  icon: LucideIcon
  /** Fetched on click: points pages so their payload has the latest totals, the profile because it needs you signed in. */
  prefetch?: false
  /** Other pages that belong to it. */
  also?: RegExp
}

const home: NavItem = { href: "/", labelKey: "nav.home", icon: Home, prefetch: false }
const events: NavItem = { href: "/events", labelKey: "nav.events", hintKey: "nav.events.hint", icon: CalendarDays }
const leaderboard: NavItem = { href: "/leaderboard", labelKey: "nav.leaderboard", hintKey: "nav.leaderboard.hint", icon: Trophy, prefetch: false, also: /^\/(members|departments)\// }
const projects: NavItem = { href: "/projects", labelKey: "nav.projects", hintKey: "nav.projects.hint", icon: Shapes }
const magazines: NavItem = { href: "/magazines", labelKey: "nav.magazines", hintKey: "nav.magazines.hint", icon: BookOpen }
const structure: NavItem = { href: "/club-structure", labelKey: "nav.structure", hintKey: "nav.structure.hint", icon: Layout }
const how: NavItem = { href: "/how", labelKey: "nav.howItWorks", hintKey: "nav.howItWorks.hint", icon: BadgeHelp }
// The profile, called by what people look for in it. Signed out, it asks you to sign in and brings you back.
const certificates: NavItem = { href: "/profile", labelKey: "nav.certificates", hintKey: "nav.certificates.hint", icon: Award, prefetch: false }
const wallet: NavItem = { href: "/wallet", labelKey: "nav.wallet", hintKey: "nav.wallet.hint", icon: Wallet }

/** The desktop bar: what most visitors come for. Everything else is in the panel. */
export const barItems = [events, leaderboard, magazines]
/** The phone's tab bar, before "More". */
export const tabItems = [home, events, certificates, wallet]
/** The panel's own-pages group, for members. */
export const yourItems = [certificates, wallet]
/** The panel's other groups. Projects are one row, and only while the club has them switched on. */
export const navGroups = (projectsEnabled: boolean) => [
  { titleKey: "nav.group.activity", items: projectsEnabled ? [events, leaderboard, projects] : [events, leaderboard] },
  { titleKey: "nav.group.club", items: [magazines, structure, how] },
]
const panelItems = [...yourItems, ...navGroups(true).flatMap((group) => group.items)]

export const isCurrent = (pathname: string, { href, also }: NavItem) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`) || !!also?.test(pathname)

/** Whether the page is only in the panel, so "More" is the one to mark. `shown` is what already has its own link. */
export const isUnderMore = (pathname: string, shown: NavItem[]) =>
  panelItems.some((item) => !shown.includes(item) && isCurrent(pathname, item))

export const certificatesItem = certificates
