"use client"

import { useUser } from "@clerk/nextjs"
import { CheckCircle2, Info } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Card, CardContent } from "@/components/ui/card"
import { getPersonalSignInStatus } from "@/lib/personal-signin-status"

export function PersonalSignInNotice() {
  const { user, isLoaded } = useUser()
  const { t } = useTranslation()

  if (!isLoaded || !user) return null

  const status = getPersonalSignInStatus(user)
  if (status === "other") return null

  const isConnected = status === "google_connected"
  const Icon = isConnected ? CheckCircle2 : Info

  return (
    <Card className="py-4 gap-0">
      <CardContent className="px-5 flex items-start gap-3">
        <Icon
          className={
            isConnected
              ? "h-5 w-5 shrink-0 mt-0.5 text-emerald-600"
              : "h-5 w-5 shrink-0 mt-0.5 text-blue-600"
          }
          aria-hidden="true"
        />
        <div className="space-y-1 text-sm">
          <p className="font-medium text-foreground">
            {t(isConnected ? "profile.personalSignIn.connectedTitle" : "profile.personalSignIn.title")}
          </p>
          <p className="text-muted-foreground leading-relaxed">
            {t(isConnected ? "profile.personalSignIn.connectedBody" : "profile.personalSignIn.body")}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
