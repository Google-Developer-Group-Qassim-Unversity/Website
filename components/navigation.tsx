"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import "../lib/i18n-client"
import {
  Award,
  BadgeHelp,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Home,
  Languages,
  Layout,
  type LucideIcon,
  Menu,
  Shapes,
  Trophy,
  Wallet,
} from "lucide-react"
import { AuthButton } from "@/components/auth-button"
import { useProjectsEnabled } from "@/components/providers/projects-provider"
import { GdgLogo } from "@/components/gdg-logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useSwitchLanguage } from "@/hooks/use-switch-language"
import { cn } from "@/lib/utils"

interface NavItem {
  href: string
  labelKey: string
  icon: LucideIcon
  /** Fetched on click: points pages so their payload has the latest totals, the profile because it needs you signed in. */
  prefetch?: false
  /** In the phone's tab bar. The others are under "More". */
  tab?: true
  /** Other pages that belong to it. */
  also?: RegExp
}

const navItems: NavItem[] = [
  { href: "/", labelKey: "nav.home", icon: Home, prefetch: false, tab: true },
  { href: "/events", labelKey: "nav.events", icon: CalendarDays, tab: true },
  { href: "/projects", labelKey: "nav.projects", icon: Shapes },
  // The profile, called by what people look for in it. Signed out, it asks you to sign in and brings you back.
  { href: "/profile", labelKey: "nav.certificates", icon: Award, prefetch: false, tab: true },
  { href: "/leaderboard", labelKey: "nav.leaderboard", icon: Trophy, prefetch: false, also: /^\/(members|departments)\// },
  { href: "/wallet", labelKey: "nav.wallet", icon: Wallet, tab: true },
  { href: "/magazines", labelKey: "nav.magazines", icon: BookOpen },
  { href: "/club-structure", labelKey: "nav.structure", icon: Layout },
  { href: "/how", labelKey: "nav.howItWorks", icon: BadgeHelp },
]
const tabItems = navItems.filter((item) => item.tab)

/** One thing to finish or read on these pages, so the phone's tab bar stays away from the keyboard and the buttons. */
const TASK_PAGES = /^\/(sign-in|sign-up|forgot-password|onboarding|magazines\/[^/]+|events\/[^/]+\/(form|attendance)|projects\/(new|[^/]+\/edit))(\/|$)/

const isCurrent = (pathname: string, { href, also }: NavItem) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`) || !!also?.test(pathname)

/** Every page in the menus. Projects only while the club has them switched on. */
function useNavItems() {
  const projects = useProjectsEnabled()
  return navItems.filter((item) => projects || item.href !== "/projects")
}

export function Navigation() {
  const pathname = usePathname()
  const { t } = useTranslation()
  const switchLanguage = useSwitchLanguage()
  const items = useNavItems()

  return (
    <>
      <header className="page z-40 flex h-16 items-center gap-1.5 lg:sticky lg:top-3.5 lg:mt-3.5 lg:h-17 lg:rounded-4xl lg:bg-card lg:ps-4.5 lg:pe-3 lg:shadow-card">
        <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2.5 text-lg font-extrabold lg:max-xl:gap-1.5 lg:max-xl:text-base xl:me-3 whitespace-nowrap text-foreground">
          <GdgLogo priority />
          {/* The links need its room on a small laptop. */}
          <span className="lg:max-[1100px]:sr-only">{t("nav.brand")}</span>
        </Link>
        <nav aria-label={t("nav.label")} className="hidden lg:flex xl:gap-0.5">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              prefetch={item.prefetch}
              aria-current={isCurrent(pathname, item) ? "page" : undefined}
              className="flex h-10 items-center rounded-full px-2 ltr:max-xl:px-1.5 text-sm font-bold whitespace-nowrap text-ink-2 transition-colors hover:bg-surface-2 hover:text-foreground aria-[current]:bg-[image:var(--pill)] aria-[current]:text-pill-ink rtl:xl:px-3.5 ltr:xl:px-2.5 xl:text-[15px]"
            >
              {t(item.labelKey)}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-1.5">
          <Button variant="ghost" size="icon" onClick={switchLanguage} aria-label={t("nav.switchLanguage")} title={t("nav.switchLanguage")}>
            <Languages className="size-5" />
          </Button>
          <AuthButton />
        </div>
      </header>
      {TASK_PAGES.test(pathname) ? null : <TabBar pathname={pathname} />}
    </>
  )
}

const TAB_CLASS =
  "group flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs leading-4 font-bold text-ink-3 aria-[current]:text-foreground"
const TAB_ICON_CLASS =
  "grid h-7.5 w-11 place-items-center rounded-full transition-colors group-aria-[current]:bg-[image:var(--pill)] group-aria-[current]:text-pill-ink [&_svg]:size-5"

/** The phone's navigation. A page with its own bottom bar marks it `data-action-bar`, which hides this one. */
function TabBar({ pathname }: { pathname: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const moreItems = useNavItems().filter((item) => !item.tab)

  return (
    <nav
      data-tab-bar
      aria-label={t("nav.label")}
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex h-18 items-center rounded-4xl bg-card px-1.5 shadow-float lg:hidden"
    >
      {tabItems.map((item) => (
        <Link key={item.href} href={item.href} prefetch={item.prefetch} aria-current={isCurrent(pathname, item) ? "page" : undefined} className={TAB_CLASS}>
          <span className={TAB_ICON_CLASS}><item.icon /></span>
          {t(item.labelKey)}
        </Link>
      ))}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          className={cn(TAB_CLASS, "cursor-pointer")}
          aria-current={moreItems.some((item) => isCurrent(pathname, item)) ? "true" : undefined}
        >
          <span className={TAB_ICON_CLASS}><Menu /></span>
          {t("nav.more")}
        </SheetTrigger>
        <SheetContent side="bottom" className="gap-2 rounded-t-4xl border-0 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <SheetHeader className="pb-1">
            <SheetTitle>{t("nav.more")}</SheetTitle>
            <SheetDescription className="sr-only">{t("nav.label")}</SheetDescription>
          </SheetHeader>
          <ul className="px-2">
            {moreItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  prefetch={item.prefetch}
                  onClick={() => setOpen(false)}
                  aria-current={isCurrent(pathname, item) ? "page" : undefined}
                  className="flex min-h-14 items-center gap-3.5 rounded-lg px-3 text-base font-bold text-foreground hover:bg-surface-2 aria-[current]:bg-surface-2"
                >
                  <item.icon className="size-5 text-ink-3" />
                  {t(item.labelKey)}
                  <ChevronRight className="ms-auto size-4.5 text-ink-3 rtl:-scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </nav>
  )
}
