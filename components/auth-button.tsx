"use client"

import Link from "next/link"
import { useClerk, useUser } from "@clerk/nextjs"
import { LogOut, Shield, User } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrentUrl } from "@/hooks/use-current-url"
import { useIsStaff } from "@/hooks/use-is-staff"
import { config } from "@/lib/config"
import { withRedirectParam } from "@/lib/redirect-config"

/**
 * Your account: the profile, the admin panel for staff, and signing out. The language has its own button in the
 * bar, and the password, photo and connected accounts are on the profile ("Sign-in and security").
 */
export function AuthButton() {
  const { isLoaded, isSignedIn, user } = useUser()
  const { signOut } = useClerk()
  const { t, i18n } = useTranslation()
  const currentUrl = useCurrentUrl()
  // Staff (on this semester's roster, or a super admin) get the admin app link. Never from Clerk metadata.
  const isStaff = useIsStaff()

  if (!isLoaded) return <Skeleton className="size-10 rounded-full" />

  if (!isSignedIn) {
    return (
      <Button asChild>
        <Link href={withRedirectParam("/sign-in", currentUrl)}>{t("auth.joinUs")}</Link>
      </Button>
    )
  }

  const name = (user.publicMetadata?.fullArabicName as string | undefined) || user.fullName
  const email = user.primaryEmailAddress?.emailAddress

  return (
    <DropdownMenu dir={i18n.dir()} modal={false}>
      <DropdownMenuTrigger
        aria-label={t("nav.account")}
        className="grid size-11 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={user.imageUrl} alt="" className="size-10 rounded-full object-cover" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" collisionPadding={16} className="w-68">
        <div className="mb-1.5 border-b border-line px-3 pt-2 pb-3">
          {name ? <b className="block truncate text-base leading-6 text-foreground"><bdi>{name}</bdi></b> : null}
          {email ? <span className="block truncate text-start text-sm text-ink-3"><bdi dir="ltr">{email}</bdi></span> : null}
        </div>
        <DropdownMenuItem asChild>
          <Link href="/profile" prefetch={false}><User />{t("nav.profile")}</Link>
        </DropdownMenuItem>
        {isStaff ? (
          <DropdownMenuItem asChild>
            <a href={config.adminAppUrl}><Shield />{t("nav.admin")}</a>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem onSelect={() => void signOut({ redirectUrl: "/" })}>
          <LogOut className="rtl:-scale-x-100" />{t("profile.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
