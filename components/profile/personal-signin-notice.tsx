"use client"

import { useUser } from "@clerk/nextjs"
import { CheckCircle2, KeyRound } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Button } from "@/components/ui/button"
import { getPersonalSignInStatus } from "@/lib/personal-signin-status"
import { useAccountPanel } from "./use-account-panel"

/** The university email ends with graduation, so members on it are asked to connect a Google account of their own. */
export function PersonalSignInNotice() {
  const { user, isLoaded } = useUser()
  const { t } = useTranslation()
  const openAccount = useAccountPanel()

  if (!isLoaded || !user) return null

  const status = getPersonalSignInStatus(user)
  if (status === "other") return null

  if (status === "google_connected") {
    return (
      <p className="flex items-start gap-3 rounded-3xl bg-green-soft px-5 py-4 text-[15px] text-green-ink">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <span>
          <b className="block text-inherit">{t("profile.personalSignIn.connectedTitle")}</b>
          {t("profile.personalSignIn.connectedBody")}
        </span>
      </p>
    )
  }

  return (
    <section className="flex flex-wrap items-center gap-4.5 rounded-4xl bg-card px-5 py-5 shadow-card lg:px-7">
      <span className="grid size-14 shrink-0 place-items-center rounded-[20px] bg-yellow-soft text-yellow-ink">
        <KeyRound className="size-6.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 basis-64">
        <h2 className="text-xl leading-7 font-extrabold text-foreground">{t("profile.personalSignIn.title")}</h2>
        <p>{t("profile.personalSignIn.body")}</p>
      </div>
      <Button type="button" onClick={openAccount} className="max-md:w-full">{t("profile.personalSignIn.connect")}</Button>
    </section>
  )
}
