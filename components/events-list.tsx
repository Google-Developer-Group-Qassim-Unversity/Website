"use client"

import { useState } from "react"
import { EventCard } from "./event-card"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import type { ApiEventItem, ApiOpenEventItem } from "@/lib/api/types"
import { useTranslation } from "react-i18next"
import "../lib/i18n-client"

interface EventsListProps {
  events: (ApiEventItem | ApiOpenEventItem)[]
  emptyMessage?: string
  hideSignup?: boolean
  headerSlot?: React.ReactNode
}

export function EventsList({ events, emptyMessage = "No events found", hideSignup = false, headerSlot }: EventsListProps) {
  const { t } = useTranslation()

  const [searchQuery, setSearchQuery] = useState("")


  const filteredEvents = events.filter((event) =>
    event.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.description?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const showSearchBar = events.length > 10
  const showHeader = showSearchBar || headerSlot

  if (events.length === 0) {
    return (
      <div className="space-y-6">
        {/* Show headerSlot even when no events */}
        {headerSlot && (
          <div className="flex ltr:justify-end rtl:justify-start">
            {headerSlot}
          </div>
        )}
        <div className="text-center py-12 bg-surface-2 rounded-lg border border-line ">
          <p className="text-ink-2 ">{emptyMessage}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Search Bar + Semester Selector */}
      {showHeader && (
        <div className="flex items-center gap-4 flex-wrap ltr:justify-end rtl:justify-start">
          {showSearchBar && (
            <div className="relative flex-1 min-w-50 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-ink-3" />
              <Input
                type="text"
                placeholder={t('events.SearchEvents')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          )}
          {headerSlot}
        </div>
      )}

      {/* Events Grid */}
      {filteredEvents.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            // Event Card
            <EventCard key={event.id} event={event} hideSignup={hideSignup} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-surface-2 rounded-lg border border-line ">
          <p className="text-ink-2 ">{t('events.noResults')}</p>
        </div>
      )}
    </div>
  )
}
