"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useClerk, useUser } from "@clerk/nextjs"
import { LogOut, Shield } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { JoinButton } from "@/components/auth-button"
import { useProjectsEnabled } from "@/components/providers/projects-provider"
import { useIsStaff } from "@/hooks/use-is-staff"
import { config } from "@/lib/config"
import { isCurrent, navGroups, type NavItem, yourItems } from "@/lib/navigation"

const ROW_CLASS =
  "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-start text-base leading-6 font-bold text-foreground outline-none transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring aria-[current]:bg-surface-3 [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-ink-3"

/** Every page, in groups: yours, what the club does, and the club itself. The same on a computer and a phone. */
export function NavPanel({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useTranslation()
  const projects = useProjectsEnabled()

  return (
    <div className="grid gap-2 lg:grid-cols-[1.15fr_1fr_1fr] lg:gap-5">
      <YourGroup onNavigate={onNavigate} />
      {navGroups(projects).map(({ titleKey, items }) => (
        <Group key={titleKey} title={t(titleKey)} className="lg:py-2">
          {items.map((item) => <Row key={item.href} item={item} onNavigate={onNavigate} />)}
        </Group>
      ))}
    </div>
  )
}

/** The one place for your account: your pages, the admin panel for staff, and signing out. */
function YourGroup({ onNavigate }: { onNavigate: () => void }) {
  const { t } = useTranslation()
  const { isSignedIn, user } = useUser()
  const { signOut } = useClerk()
  // Staff (on this semester's roster, or a super admin) get the admin app link. Never from Clerk metadata.
  const isStaff = useIsStaff()
  const name = (user?.publicMetadata?.fullArabicName as string | undefined) || user?.fullName
  const email = user?.primaryEmailAddress?.emailAddress

  return (
    <Group title={t("nav.group.yours")} className="rounded-[20px] bg-surface-2 p-2 [&_a:hover]:bg-surface-3 [&_li_button:hover]:bg-surface-3">
      {isSignedIn ? (
        <li className="px-3 pb-2">
          {name ? <b className="block truncate text-base leading-6 text-foreground"><bdi>{name}</bdi></b> : null}
          {email ? <span className="block truncate text-start text-sm text-ink-3"><bdi dir="ltr">{email}</bdi></span> : null}
        </li>
      ) : (
        <li className="px-3 pb-2">
          <p className="mb-3 text-[15px] leading-6 text-ink-2">{t("nav.signInPitch")}</p>
          <JoinButton onClick={onNavigate} className="hover:bg-primary/85!" />
        </li>
      )}
      {yourItems.map((item) => <Row key={item.href} item={item} onNavigate={onNavigate} />)}
      {isStaff ? (
        <li><a href={config.adminAppUrl} className={ROW_CLASS}><Shield />{t("nav.admin")}</a></li>
      ) : null}
      {isSignedIn ? (
        <li>
          <button type="button" className={ROW_CLASS} onClick={() => void signOut({ redirectUrl: "/" })}>
            <LogOut className="rtl:-scale-x-100" />{t("profile.signOut")}
          </button>
        </li>
      ) : null}
    </Group>
  )
}

function Group({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={className}>
      <h2 className="px-3 pt-2 pb-1 text-sm leading-6 font-bold text-ink-3">{title}</h2>
      <ul>{children}</ul>
    </section>
  )
}

function Row({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  const { t } = useTranslation()
  const pathname = usePathname()

  return (
    <li>
      <Link href={item.href} prefetch={item.prefetch} onClick={onNavigate} aria-current={isCurrent(pathname, item) ? "page" : undefined} className={ROW_CLASS}>
        <item.icon />
        <span className="min-w-0">
          {t(item.labelKey)}
          {item.hintKey ? <small className="block text-sm leading-5 font-normal text-ink-3">{t(item.hintKey)}</small> : null}
        </span>
      </Link>
    </li>
  )
}
