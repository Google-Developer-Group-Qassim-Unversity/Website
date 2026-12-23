"use client"

import { BellRing } from "lucide-react"
import { EventCard, EventLiveCard, EventRow, EventWideCard } from "@/components/event-card"
import { SectionHeader } from "@/components/section-header"
import { useEvents, useOpenEvents } from "@/hooks/queries/use-events"
import { getEventPhase, isPastPublicEvent, isUpcomingOrLivePublicEvent } from "@/lib/event-utils"
import { getTranslation } from "@/lib/i18n"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

/** What this shows depends on how many events are coming: none, one, or a row of them. */
export function EventsSection({ lang }: { lang: Language }) {
  const t = (key: string) => getTranslation(lang, key)
  const { data: openEvents = [] } = useOpenEvents()
  const { data: allEvents = [] } = useEvents()

  const byStart = (a: { start_datetime: string }, b: { start_datetime: string }) => a.start_datetime.localeCompare(b.start_datetime)
  const open = openEvents.filter((event) => isUpcomingOrLivePublicEvent(event)).sort(byStart)
  const link = { href: "/events", label: t("home.allEvents") }

  if (open.length === 0) {
    const past = allEvents.filter((event) => isPastPublicEvent(event)).sort((a, b) => byStart(b, a)).slice(0, 4)
    return (
      <section className="page">
        <div className="flex items-center gap-4.5 rounded-3xl bg-card px-5 py-5 shadow-card md:px-6">
          <span className="grid size-14 shrink-0 place-items-center rounded-[20px] bg-yellow-soft text-yellow-ink">
            <BellRing className="size-6.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl leading-7 font-extrabold text-foreground">{t("home.noneTitle")}</h2>
            <p>{t("home.noneText")}</p>
          </div>
        </div>
        {past.length > 0 ? (
          <div className="mt-11">
            <SectionHeader title={t("home.lately")} link={link} />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5">
              {past.map((event) => <EventCard key={event.id} event={event} past />)}
            </div>
          </div>
        ) : null}
      </section>
    )
  }

  if (open.length === 1) {
    return (
      <section className="page">
        <SectionHeader title={t(getEventPhase(open[0]) === "live" ? "eventDetail.status.live" : "home.next")} link={link} />
        <EventWideCard event={open[0]} />
      </section>
    )
  }

  const live = open.filter((event) => getEventPhase(event) === "live")
  const upcoming = open.filter((event) => getEventPhase(event) !== "live").slice(0, 4)
  return (
    <section className="page">
      <SectionHeader title={t("home.upcoming")} link={link} />
      <div className="flex flex-col gap-3 lg:gap-5">
        {live.map((event) => <EventLiveCard key={event.id} event={event} />)}
        {upcoming.length <= 2 ? (
          <div className={cn("grid gap-3 lg:gap-5", upcoming.length === 2 && "lg:grid-cols-2")}>
            {upcoming.map((event) => <EventWideCard key={event.id} event={event} half={upcoming.length === 2} />)}
          </div>
        ) : (
          <EventRow>
            {upcoming.map((event) => <EventCard key={event.id} event={event} />)}
          </EventRow>
        )}
      </div>
    </section>
  )
}
