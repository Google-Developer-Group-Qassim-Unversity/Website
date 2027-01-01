"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import "../lib/i18n-client"
import { ChevronDown, Languages, Menu } from "lucide-react"
import { AuthButton } from "@/components/auth-button"
import { GdgLogo } from "@/components/gdg-logo"
import { NavPanel } from "@/components/nav-panel"
import { ThemeSwitch } from "@/components/theme-switch"
import { Button } from "@/components/ui/button"
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useSwitchLanguage } from "@/hooks/use-switch-language"
import { barItems, certificatesItem, isCurrent, isUnderMore, tabItems } from "@/lib/navigation"
import { cn } from "@/lib/utils"

/** One thing to finish or read on these pages, so the phone's tab bar stays away from the keyboard and the buttons. */
const TASK_PAGES = /^\/(sign-in|sign-up|forgot-password|onboarding|magazines\/[^/]+|events\/[^/]+\/(form|attendance)|projects\/(new|[^/]+\/edit))(\/|$)/

const BAR_LINK_CLASS =
  "flex h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-base font-bold whitespace-nowrap text-ink-2 outline-none transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring data-[state=open]:bg-surface-2 data-[state=open]:text-foreground aria-[current]:bg-surface-3 aria-[current]:text-foreground xl:px-4"

export function Navigation() {
  const pathname = usePathname()
  const { t } = useTranslation()
  const switchLanguage = useSwitchLanguage()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        {/* The panel is as wide as the bar and hangs from it, so it is in the same place in both languages. */}
        <PopoverAnchor asChild>
          <header className="page z-40 flex h-16 items-center gap-1.5 lg:sticky lg:top-3.5 lg:mt-3.5 lg:h-17 lg:rounded-4xl lg:bg-card lg:ps-4.5 lg:pe-3 lg:shadow-card">
            <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2.5 text-lg font-extrabold whitespace-nowrap text-foreground lg:me-2 xl:me-4">
              <GdgLogo priority />
              {t("nav.brand")}
            </Link>
            <nav aria-label={t("nav.label")} className="hidden gap-0.5 lg:flex">
              {barItems.map((item) => (
                <Link key={item.href} href={item.href} prefetch={item.prefetch} aria-current={isCurrent(pathname, item) ? "page" : undefined} className={BAR_LINK_CLASS}>
                  {t(item.labelKey)}
                </Link>
              ))}
              <PopoverTrigger className={cn(BAR_LINK_CLASS, "group")} aria-current={isUnderMore(pathname, [...barItems, certificatesItem]) ? "true" : undefined}>
                {t("nav.more")}
                <ChevronDown className="size-4 text-ink-3 transition-transform group-data-[state=open]:rotate-180" />
              </PopoverTrigger>
            </nav>
            <div className="ms-auto flex items-center gap-1.5">
              {/* On a phone it is in "More": there is no room for it beside the join button. */}
              <ThemeSwitch className="max-lg:hidden" />
              <Button variant="ghost" size="icon" onClick={switchLanguage} aria-label={t("nav.switchLanguage")} title={t("nav.switchLanguage")}>
                <Languages className="size-5" />
              </Button>
              <AuthButton />
            </div>
          </header>
        </PopoverAnchor>
        <PopoverContent
          side="bottom"
          align="center"
          sideOffset={10}
          avoidCollisions={false}
          aria-label={t("nav.more")}
          className="max-h-[calc(100dvh-7rem)] w-[var(--radix-popover-trigger-width)] overflow-y-auto rounded-4xl border-0 p-5 max-lg:hidden"
        >
          <NavPanel onNavigate={() => setOpen(false)} />
        </PopoverContent>
      </Popover>
      {TASK_PAGES.test(pathname) ? null : <TabBar pathname={pathname} />}
    </>
  )
}

const TAB_CLASS =
  "group flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs leading-4 font-bold text-ink-3 aria-[current]:text-foreground"
const TAB_ICON_CLASS =
  "grid h-7.5 w-11 place-items-center rounded-full transition-colors group-aria-[current]:bg-surface-3 [&_svg]:size-5"

/** The phone's navigation. A page with its own bottom bar marks it `data-action-bar`, which hides this one. */
function TabBar({ pathname }: { pathname: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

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
        <SheetTrigger className={cn(TAB_CLASS, "cursor-pointer")} aria-current={isUnderMore(pathname, tabItems) ? "true" : undefined}>
          <span className={TAB_ICON_CLASS}><Menu /></span>
          {t("nav.more")}
        </SheetTrigger>
        <SheetContent
          side="bottom"
          data-nav-sheet
          className="max-h-[88dvh] gap-0 rounded-t-4xl border-0 lg:hidden [&>button:last-child]:top-3 [&>button:last-child]:end-3 [&>button:last-child]:grid [&>button:last-child]:size-11 [&>button:last-child]:place-items-center [&>button:last-child]:rounded-full [&>button:last-child_svg]:size-5"
        >
          <SheetHeader className="h-17 flex-row items-center ps-6 pe-16">
            <SheetTitle>{t("nav.more")}</SheetTitle>
            <SheetDescription className="sr-only">{t("nav.label")}</SheetDescription>
            <ThemeSwitch className="ms-auto" />
          </SheetHeader>
          <div className="overflow-y-auto px-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            <NavPanel onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  )
}
