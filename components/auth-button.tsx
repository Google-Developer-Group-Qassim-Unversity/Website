"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrentUrl } from "@/hooks/use-current-url"
import { certificatesItem, isCurrent } from "@/lib/navigation"
import { withRedirectParam } from "@/lib/redirect-config"

/** Signs you in and brings you back to this page. */
export function JoinButton({ className, onClick }: { className?: string; onClick?: () => void }) {
  const { t } = useTranslation()
  const currentUrl = useCurrentUrl()

  return (
    <Button asChild className={className}>
      <Link href={withRedirectParam("/sign-in", currentUrl)} onClick={onClick}>{t("auth.joinUs")}</Link>
    </Button>
  )
}

/**
 * The bar's last button. Signed in, it opens the account page, where the certificates are; the admin panel and signing
 * out are in the navigation panel. A phone has a tab for that page, so there it only asks you to join.
 */
export function AuthButton() {
  const { isLoaded, isSignedIn } = useUser()
  const { t } = useTranslation()
  const pathname = usePathname()

  if (!isLoaded) return <Skeleton className="h-11 w-28 rounded-full" />
  if (!isSignedIn) return <JoinButton />

  return (
    <Button asChild variant="outline" className="aria-[current]:bg-surface-3 max-lg:hidden">
      <Link href={certificatesItem.href} prefetch={false} aria-current={isCurrent(pathname, certificatesItem) ? "page" : undefined}>
        <certificatesItem.icon className="size-5" />
        {t("nav.accountAndCertificates")}
      </Link>
    </Button>
  )
}
