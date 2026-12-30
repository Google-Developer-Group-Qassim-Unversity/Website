"use client"

import { useUser } from "@clerk/nextjs"
import { useQuery } from "@tanstack/react-query"
import { KeyRound } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { NoticeCard } from "@/components/notice-card"
import { useAccountPanel } from "@/components/profile/use-account-panel"
import { Button } from "@/components/ui/button"
import { useApi } from "@/hooks/use-api"
import { hasOnlyUniversitySignIn } from "@/lib/personal-signin-status"

/**
 * On the home page, for members near graduation who can only sign in with their university email.
 * Backend knows who is near graduation, and whether an admin has the reminder on.
 */
export function AccountExpiryNotice() {
  const { user } = useUser()
  const { t } = useTranslation()
  const api = useApi()
  const openAccount = useAccountPanel()
  const atRisk = hasOnlyUniversitySignIn(user)
  const { data } = useQuery({
    queryKey: ["expiryNotice", user?.id],
    queryFn: () => api.get<{ show: boolean }>("/expiry-reminder/me"),
    enabled: atRisk,
    staleTime: 5 * 60_000,
  })

  if (!atRisk || !data?.show) return null

  return (
    <div className="page">
      <NoticeCard
        icon={KeyRound}
        title={t("profile.personalSignIn.title")}
        text={t("expiryNotice.text")}
        action={<Button type="button" onClick={openAccount} className="max-md:w-full">{t("profile.personalSignIn.connect")}</Button>}
      />
    </div>
  )
}
