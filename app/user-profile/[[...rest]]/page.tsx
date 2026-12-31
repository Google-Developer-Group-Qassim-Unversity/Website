'use client'

import { RedirectToSignIn, UserProfile, useUser, useClerk } from '@clerk/nextjs'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Loader2, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import '@/lib/i18n-client'

export default function UserProfilePage() {
  const { t } = useTranslation()
  const { user, isLoaded } = useUser()
  const { signOut } = useClerk()
  const router = useRouter()

  if (!isLoaded) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="size-7 animate-spin text-ink-3" />
      </div>
    )
  }

  if (!user) return <RedirectToSignIn />

  // Get the full Arabic name from metadata
  const fullArabicName = user.publicMetadata?.fullArabicName as string | undefined

  const handleSignOut = async () => {
    await signOut()
    router.push('/sign-in')
  }

  const SignOutIcon = () => (
    <LogOut className="w-4 h-4" />
  )

  const SignOutPage = () => {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-6 space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-extrabold text-foreground">{t('userProfile.signOutTitle')}</h2>
          <p className="text-ink-2 max-w-md">
            {t('userProfile.signOutDescription')}
          </p>
        </div>
        <Button
          onClick={handleSignOut}
          variant="outline"
          size="lg"
          className="w-full max-w-xs"
        >
          <LogOut className="size-5" />
          {t('userProfile.signOutButton')}
        </Button>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="mx-auto max-w-[880px]">
        <PageHeader
          heading={fullArabicName ? t('userProfile.titleWithName', { name: fullArabicName }) : t('userProfile.title')}
          subHeading={t('userProfile.description')}
        />
        <div className="flex justify-center">
          <UserProfile
            appearance={{
              elements: {
                // Emails and names keep their own direction on the Arabic page.
                rootBox: "w-full [&_:is(p,span)]:[unicode-bidi:plaintext]",
                card: "rounded-4xl border-0 shadow-card",
                // Sign in with Apple is for the member app only: the website has no Apple web credentials, so
                // "Connect account" must not offer Apple once production Clerk turns Apple on. The menu items share
                // one element key (`menuItem__connectedAccounts`); only the provider icon names the provider
                // (`providerIcon__apple`, from @clerk/ui 1.40). If Clerk renames either, this hides nothing and
                // breaks nothing. An Apple account a member already linked in the app stays listed.
                menuItem__connectedAccounts: {
                  "&:has(.cl-providerIcon__apple)": { display: "none" },
                },
              }
            }}
          >
            <UserProfile.Page
              label={t('userProfile.signOutTab')}
              labelIcon={<SignOutIcon />}
              url="sign-out"
            >
              <SignOutPage />
            </UserProfile.Page>
          </UserProfile>
        </div>
      </div>
    </div>
  )
}
