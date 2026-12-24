import Link from "next/link"
import { CalendarDays, ChevronRight, Sparkle, type LucideIcon } from "lucide-react"
import type { ApiPointsEvent, ApiPointsHistoryItem } from "@/lib/api/types"
import { datesText, eventDates } from "@/lib/event-dates"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

export function resolveHistoryItems(
  history: ApiPointsHistoryItem[] | undefined,
  events: ApiPointsEvent[],
): ApiPointsHistoryItem[] {
  if (history) return history
  return events.map((event, idx) => ({
    kind: event.bonus_row ? "bonus" : "event",
    id: `${event.bonus_row ? "bonus" : "event"}:${event.event_id}:${idx}`,
    title: event.event_name,
    label_en: event.action_name,
    label_ar: event.ar_action_name,
    points: event.points,
    occurred_at: event.start_datetime,
    end_datetime: event.end_datetime,
    dates: null,
    event_id: event.location_type === "online" || event.location_type === "on-site" ? event.event_id : null,
    bonus_id: null,
    location_type: event.location_type === "online" || event.location_type === "on-site" ? event.location_type : null,
  }))
}

interface PointsHistoryListProps {
  history: ApiPointsHistoryItem[] | undefined
  events: ApiPointsEvent[]
  lang: Language
  emptyText: string
}

/** Where the points came from: events, and what was given or taken outside them. Goes inside a card. */
export function PointsHistoryList({ history, events, lang, emptyText }: PointsHistoryListProps) {
  const items = resolveHistoryItems(history, events)
  if (items.length === 0) return <p className="px-5 pb-8 lg:px-7">{emptyText}</p>

  return (
    <ul className="pb-2">
      {items.map((item) => (
        <li key={item.id} className="border-t border-line">
          {item.event_id !== null ? (
            <Link href={`/events/${item.event_id}`} className="group flex min-h-18 items-center gap-3.5 px-5 py-3 transition-colors outline-none hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:px-7">
              <HistoryLine item={item} lang={lang} />
              <ChevronRight className="-ms-1 size-4.5 shrink-0 text-ink-3 rtl:-scale-x-100" aria-hidden="true" />
            </Link>
          ) : (
            <div className="flex min-h-18 items-center gap-3.5 px-5 py-3 lg:px-7">
              <HistoryLine item={item} lang={lang} />
              <span className="-ms-1 w-4.5 shrink-0" />
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

function HistoryLine({ item, lang }: { item: ApiPointsHistoryItem; lang: Language }) {
  const isBonus = item.kind === "bonus"
  const Icon: LucideIcon = isBonus ? Sparkle : CalendarDays
  const label =
    lang === "ar"
      ? item.label_ar || item.label_en || (isBonus ? (item.points < 0 ? "خصم" : "مكافأة") : "")
      : item.label_en || item.label_ar || (isBonus ? (item.points < 0 ? "Discount" : "Bonus") : "")
  const dates = item.dates ?? eventDates({ start_datetime: item.occurred_at, end_datetime: item.end_datetime ?? item.occurred_at })
  const day = datesText(dates, lang)

  return (
    <>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-[14px]", isBonus ? "bg-yellow-soft text-yellow-ink" : "bg-blue-soft text-blue-ink")}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-[1.5] font-bold wrap-break-word text-foreground">
          <bdi>{item.title}</bdi>
        </span>
        <span className="flex flex-wrap gap-x-2.5 text-sm">
          {label ? <bdi>{label}</bdi> : null}
          <span className="text-ink-3">{day}</span>
        </span>
      </span>
      <span className={cn("shrink-0 text-lg font-bold tabular-nums", item.points > 0 ? "text-green-ink" : item.points < 0 ? "text-red-ink" : "text-ink-3")} dir="ltr">
        {item.points > 0 ? `+${item.points}` : item.points}
      </span>
    </>
  )
}
