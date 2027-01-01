"use client"

import Link from "next/link"
import { Check, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { cardLink, Cut } from "@/components/event-card"
import { EventPoster } from "@/components/event-poster"
import type { ApiMyEventItem, AttendanceDate } from "@/lib/api/types"
import { attendedEveryDay } from "@/lib/certificates"
import { eventDay } from "@/lib/event-dates"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"
import { CertificateDownloadButton } from "./certificate-download-button"

/** A mark for each day of an event that ran over several. */
function AttendedDays({ dates }: { dates: AttendanceDate[] }) {
  const { t, i18n } = useTranslation()
  return (
    <ul className="flex flex-wrap items-center gap-1.5">
      {dates.map(({ date, attended }, index) => {
        const day = eventDay({ start_datetime: date, end_datetime: date }, i18n.language as Language)
        const label = `${t("profile.day")} ${index + 1}, ${day}: ${t(attended ? "profile.attended" : "profile.notAttended")}`
        const Icon = attended ? Check : X
        return (
          <li key={date} title={label} className={cn("grid size-6 place-items-center rounded-full", attended ? "bg-green-soft text-green-ink" : "bg-red-soft text-red-ink")}>
            <Icon className="size-3.5" strokeWidth={3} aria-hidden="true" />
            <span className="sr-only">{label}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** An event you attended, with your certificate. The button is under the name on a phone and at the end on wider screens. */
export function CertificateRow({ event }: { event: ApiMyEventItem }) {
  const { t, i18n } = useTranslation()
  const dates = event.attendance_dates

  return (
    <article className="relative flex gap-3.5 rounded-3xl bg-card p-2.5 shadow-card transition-shadow hover:shadow-float md:items-center md:pe-4">
      <EventPoster event={event} sizes="96px" className="w-20 shrink-0 self-start rounded-[16px] md:w-15 md:self-center" />
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 py-0.5 md:flex-row md:flex-wrap md:items-center md:gap-x-4">
        <div className="min-w-0 md:flex-1 md:basis-52">
          <h3 className="text-base leading-6 font-bold text-foreground md:text-[17px]">
            <Link href={`/events/${event.id}`} className={cardLink}>
              <Cut className="line-clamp-2">{event.name}</Cut>
            </Link>
          </h3>
          <p className="text-sm">{eventDay(event, i18n.language as Language)}</p>
          {dates.length > 1 ? <div className="relative z-10 mt-1.5 w-fit"><AttendedDays dates={dates} /></div> : null}
        </div>
        {attendedEveryDay(event) ? (
          <div className="relative z-10 w-fit"><CertificateDownloadButton eventId={event.id} /></div>
        ) : (
          <p className="text-sm md:max-w-56">{t("profile.certificateDisabledTooltip")}</p>
        )}
      </div>
    </article>
  )
}
