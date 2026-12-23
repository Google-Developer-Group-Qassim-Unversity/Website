'use client'

import { useUser, UserButton } from '@clerk/nextjs'
import { useTranslation } from 'react-i18next'
import '@/lib/i18n-client'

export function UserAccountCard() {
  const { t } = useTranslation()
  const { user } = useUser()

  return (
    <div className="flex items-center gap-4 rounded-3xl bg-card px-5 py-4 shadow-card">
      <UserButton appearance={{ elements: { avatarBox: 'size-12 cursor-pointer' } }} />
      <div className="min-w-0">
        <b className="block truncate leading-6 text-foreground">{user?.fullName || t('userCard.defaultName')}</b>
        <span className="block truncate text-start text-[15px] leading-6"><bdi dir="ltr">{user?.primaryEmailAddress?.emailAddress}</bdi></span>
      </div>
    </div>
  )
}
