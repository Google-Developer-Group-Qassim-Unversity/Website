"use client"

import { BellRing, History } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { EventsList } from "@/components/events-list"
import { EventsSemesterSelector } from "@/components/events-semester-selector"
import { NoticeCard } from "@/components/notice-card"
import { useEvents, useOpenEvents } from "@/hooks/queries/use-events"
import { isPastPublicEvent, isUpcomingOrLivePublicEvent } from "@/lib/event-utils"

interface EventsContentProps {
  semester: number | null
  availableSemesters: number[]
  openEventsTitle: string
  pastEventsTitle: string
}

export function EventsContent({
  semester,
  availableSemesters,
  openEventsTitle,
  pastEventsTitle,
}: EventsContentProps) {
  const { t } = useTranslation()
  const { data: openEvents = [] } = useOpenEvents()
  const { data: allEvents = [] } = useEvents(semester)

  const upcomingAndLiveEvents = openEvents
    .filter((event) => isUpcomingOrLivePublicEvent(event))
    .sort((a, b) => a.start_datetime.localeCompare(b.start_datetime))

  const pastEvents = allEvents
    .filter((event) => isPastPublicEvent(event))
    .sort((a, b) => new Date(b.end_datetime).getTime() - new Date(a.end_datetime).getTime())

  return (
    <div className="flex flex-col gap-13 lg:gap-22">
      <EventsList title={openEventsTitle} events={upcomingAndLiveEvents} empty={<NoticeCard as="h3" icon={BellRing} title={t("home.noneTitle")} text={t("home.noneText")} />} />
      <EventsList
        title={pastEventsTitle}
        events={pastEvents}
        empty={<NoticeCard as="h3" icon={History} title={t("events.noPastEvents")} />}
        past
        headerSlot={<EventsSemesterSelector currentSemester={semester} availableSemesters={availableSemesters} />}
      />
    </div>
  )
}
