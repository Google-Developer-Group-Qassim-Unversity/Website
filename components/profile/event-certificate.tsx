"use client"

import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { useMyEvents } from "@/hooks/queries/use-my-events"
import { attendedEveryDay } from "@/lib/certificates"
import { CertificateDownloadButton } from "./certificate-download-button"

/** On the page of an event you attended: your certificate. Nothing for anyone else. */
export function EventCertificate({ eventId }: { eventId: number }) {
  const { data } = useMyEvents()
  const { t } = useTranslation()
  const event = data?.attended.find((attended) => attended.id === eventId)
  if (!event || !attendedEveryDay(event)) return null

  return (
    <section className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl bg-card px-5 py-4 shadow-card md:mb-6">
      <h2 className="min-w-0 flex-1 basis-40 text-lg leading-7 font-extrabold text-foreground">{t("eventDetail.certificateReady")}</h2>
      <CertificateDownloadButton eventId={event.id} />
    </section>
  )
}
