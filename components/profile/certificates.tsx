"use client"

import Link from "next/link"
import { useState } from "react"
import { Award, CloudOff } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { NoticeCard } from "@/components/notice-card"
import { SectionHeader } from "@/components/section-header"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useMyEvents } from "@/hooks/queries/use-my-events"
import { cn } from "@/lib/utils"
import { CertificateRow } from "./certificate-row"

/** How many show before "all of them", so the rest of the profile stays near. */
const SHOWN = 4

/** The events you attended, newest first, each with its certificate to download. */
export function Certificates({ className }: { className?: string }) {
  const { data, isError, isFetching, refetch } = useMyEvents()
  const { t } = useTranslation()
  const [all, setAll] = useState(false)
  const attended = data?.attended

  return (
    <section id="certificates" className={cn("scroll-mt-28", className)}>
      <SectionHeader title={t("nav.certificates")} />
      {attended ? (
        attended.length === 0 ? (
          <NoticeCard
            as="h3"
            icon={Award}
            title={t("profile.noCertificates")}
            text={t("profile.noCertificatesHint")}
            action={<Button asChild variant="outline"><Link href="/events">{t("nav.events")}</Link></Button>}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {(all ? attended : attended.slice(0, SHOWN)).map((event) => <CertificateRow key={event.id} event={event} />)}
            {!all && attended.length > SHOWN ? (
              <Button type="button" variant="outline" onClick={() => setAll(true)}>
                {t("profile.allCertificates", { total: attended.length })}
              </Button>
            ) : null}
          </div>
        )
      ) : isError ? (
        <NoticeCard
          as="h3"
          icon={CloudOff}
          title={t("home.eventsFailed")}
          action={<Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>{t("magazines.loadError.retry")}</Button>}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((index) => <Skeleton key={index} className="h-34 rounded-3xl md:h-24" />)}
        </div>
      )}
    </section>
  )
}
