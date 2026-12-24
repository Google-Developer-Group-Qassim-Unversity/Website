"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { EventCard, EventWideCard } from "@/components/event-card"
import { NoticeCard } from "@/components/notice-card"
import { SectionHeader } from "@/components/section-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ApiEventItem, ApiOpenEventItem } from "@/lib/api/types"
import { getEventPhase } from "@/lib/event-utils"

const SEARCH_FROM = 10
/** A phone shows past events a few at a time, so the end of the page stays in reach. */
const PHONE_PAGE = 12

interface EventsListProps {
  title: string
  events: (ApiEventItem | ApiOpenEventItem)[]
  /** What stands here while there are none. */
  empty: React.ReactNode
  past?: boolean
  headerSlot?: React.ReactNode
}

/** A section of events. What is running now leads it, and one or two events fill the row. */
export function EventsList({ title, events, empty, past = false, headerSlot }: EventsListProps) {
  const { t } = useTranslation()
  const [query, setQuery] = useState("")
  const [phoneLimit, setPhoneLimit] = useState(PHONE_PAGE)

  const needle = query.trim().toLowerCase()
  const shown = needle
    ? events.filter((event) => event.name.toLowerCase().includes(needle) || event.description?.toLowerCase().includes(needle))
    : events
  const isWide = (event: ApiEventItem | ApiOpenEventItem) => !past && getEventPhase(event) === "live"
  const live = shown.filter(isWide)
  const rest = shown.filter((event) => !isWide(event))
  const fewLeft = !past && !needle && rest.length <= 2

  return (
    <section>
      <SectionHeader title={title}>
        {events.length > SEARCH_FROM ? (
          <div className="relative w-full max-w-80 max-md:order-last max-md:max-w-none">
            <Search className="pointer-events-none absolute start-4 top-1/2 size-[18px] -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <Input type="search" aria-label={t("events.SearchEvents")} placeholder={t("events.SearchEvents")} value={query} onChange={(e) => setQuery(e.target.value)} className="ps-11" />
          </div>
        ) : null}
        {headerSlot}
      </SectionHeader>

      {shown.length === 0 ? (
        needle ? <NoticeCard icon={Search} as="h3" title={t("events.noResults")} /> : empty
      ) : (
        <div className="flex flex-col gap-3 lg:gap-5">
          {live.map((event) => <EventWideCard key={event.id} event={event} />)}
          {fewLeft ? (
            <div className={rest.length === 2 ? "grid gap-3 lg:grid-cols-2 lg:gap-5" : "contents"}>
              {rest.map((event) => <EventWideCard key={event.id} event={event} half={rest.length === 2} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {rest.map((event, i) => (
                <div key={event.id} className={past && i >= phoneLimit ? "contents max-md:hidden" : "contents"}>
                  <EventCard event={event} past={past} />
                </div>
              ))}
            </div>
          )}
          {past && rest.length > phoneLimit ? (
            <Button variant="outline" size="lg" className="mt-1 md:hidden" onClick={() => setPhoneLimit((limit) => limit + PHONE_PAGE)}>{t("events.showMore")}</Button>
          ) : null}
        </div>
      )}
    </section>
  )
}
