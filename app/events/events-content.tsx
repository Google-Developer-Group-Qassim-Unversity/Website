"use client"

import { EventsList } from "@/components/events-list"
import { EventsSemesterSelector } from "@/components/events-semester-selector"
import { useEvents, useOpenEvents } from "@/hooks/queries/use-events"
import { isPastPublicEvent, isUpcomingOrLivePublicEvent } from "@/lib/event-utils"

interface EventsContentProps {
  semester: number | null
  availableSemesters: number[]
  openEventsTitle: string
  pastEventsTitle: string
  emptyMessage: string
  noPastEventsMessage: string
}

export function EventsContent({
  semester,
  availableSemesters,
  openEventsTitle,
  pastEventsTitle,
  emptyMessage,
  noPastEventsMessage,
}: EventsContentProps) {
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
      <EventsList title={openEventsTitle} events={upcomingAndLiveEvents} emptyMessage={emptyMessage} />
      <EventsList
        title={pastEventsTitle}
        events={pastEvents}
        emptyMessage={noPastEventsMessage}
        past
        headerSlot={<EventsSemesterSelector currentSemester={semester} availableSemesters={availableSemesters} />}
      />
    </div>
  )
}
