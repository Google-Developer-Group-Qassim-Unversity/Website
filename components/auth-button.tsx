"use client"

import { UserButton, useUser } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import Link from "next/link"
import { User, Shield, Globe } from "lucide-react"
import { useTranslation } from 'react-i18next'
import '@/lib/i18n-client'
import { useCurrentUrl } from '@/hooks/use-current-url'
import { useSwitchLanguage } from '@/hooks/use-switch-language'
import { useIsStaff } from '@/hooks/use-is-staff'
import { withRedirectParam } from '@/lib/redirect-config'

const ADMIN_APP_URL = process.env.NEXT_PUBLIC_ADMIN_APP_URL ?? 'https://admin.gdg-q.com'

export function AuthButton() {
  const { isLoaded, isSignedIn } = useUser()
  const { t, i18n } = useTranslation()
  const isRTL = i18n.language === 'ar'
  const currentUrl = useCurrentUrl()
  // Staff (on this semester's roster, or a super admin) get the admin app link. Never from Clerk metadata.
  const isAdmin = useIsStaff()
  const switchLanguage = useSwitchLanguage()

  if (!isLoaded) {
    return (
      <Skeleton className="size-10 rounded-full" />
    )
  }

  if (isSignedIn) {
    return (
      <UserButton
        appearance={{
          elements: {
            avatarBox: "size-10",
            userButtonPopoverCard: isRTL ? "rtl" : "",
          },
        }}
      >
        <UserButton.MenuItems>
          <UserButton.Link
            label={t('nav.profile')}
            labelIcon={<User className="w-4 h-4" />}
            href="/profile"
          />
          {isAdmin && (
            <UserButton.Link
              label={t('nav.admin')}
              labelIcon={<Shield className="w-4 h-4" />}
              href={ADMIN_APP_URL}
            />
          )}
          <UserButton.Action
            label={i18n.language === 'en' ? t('nav.arabic') : t('nav.english')}
            labelIcon={<Globe className="w-4 h-4" />}
            onClick={switchLanguage}
          />
          <UserButton.Action label="manageAccount" />
          <UserButton.Action label="signOut" />
        </UserButton.MenuItems>
      </UserButton>
    )
  }

  const signInUrl = withRedirectParam('/sign-in', currentUrl)

  return (
    <Button asChild>
      <Link href={signInUrl}>{t('auth.joinUs')}</Link>
    </Button>
  )
}
