"use client"

import Link from "next/link"
import { Check, Clock, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { cardLink, Cut, Fact, useEventFacts } from "@/components/event-card"
import { EventPoster } from "@/components/event-poster"
import type { ApiMyEventItem, AttendanceDate } from "@/lib/api/types"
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

/** An event you attended, with your certificate. A row on a phone, a poster card on wider screens. */
export function AttendedEventCard({ event }: { event: ApiMyEventItem }) {
  const { t } = useTranslation()
  const { day, time, PlaceIcon } = useEventFacts(event)
  const dates = event.attendance_dates
  const attendedAll = dates.length > 0 && dates.every((date) => date.attended)

  return (
    <article className="relative flex h-full gap-3.5 rounded-3xl bg-card p-2.5 shadow-card transition-shadow hover:shadow-float md:flex-col md:gap-0 md:pb-4">
      <EventPoster event={event} sizes="(max-width: 767px) 96px, 380px" className="w-24 shrink-0 self-start rounded-[16px] md:w-full md:rounded-[18px]" />
      <div className="flex min-w-0 flex-1 flex-col md:px-2">
        <p className="pt-1 text-sm font-bold text-blue-ink md:pt-3">{day}</p>
        <h3 className="pt-0.5 pb-1.5 text-base leading-[1.5] font-bold text-foreground md:text-lg">
          <Link href={`/events/${event.id}`} className={cardLink}>
            <Cut className="line-clamp-2">{event.name}</Cut>
          </Link>
        </h3>
        <div className="flex flex-col gap-0.5 text-sm leading-normal text-ink-2 md:text-[15px]">
          <Fact icon={Clock}>{time}</Fact>
          {event.location ? <Fact icon={PlaceIcon}><Cut className="line-clamp-2">{event.location}</Cut></Fact> : null}
        </div>
        <div className="relative z-10 mt-auto flex w-fit max-w-full flex-col items-start gap-3 pt-3">
          {dates.length > 1 ? <AttendedDays dates={dates} /> : null}
          {attendedAll ? <CertificateDownloadButton eventId={event.id} /> : <p className="text-sm">{t("profile.certificateDisabledTooltip")}</p>}
        </div>
      </div>
    </article>
  )
}
