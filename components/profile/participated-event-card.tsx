"use client"

import Link from "next/link"
import { CalendarDays, ChevronRight, Sparkle, type LucideIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import type { ApiMemberBonus, ApiMyEventItem } from "@/lib/api/types"
import { eventDay } from "@/lib/event-dates"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

const ROW = "flex min-h-18 items-center gap-3.5 px-5 py-3 lg:px-7"

function Line({ icon: Icon, tone, title, day }: { icon: LucideIcon; tone: string; title: string; day: string }) {
  return (
    <>
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-[14px]", tone)}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <b className="block text-base leading-6 wrap-break-word text-foreground"><bdi>{title}</bdi></b>
        <span className="text-sm">{day}</span>
      </span>
    </>
  )
}

/** One thing you took part in: an event you can open, or points given for something else. */
export function ParticipatedRow({ event, bonus }: { event: ApiMyEventItem; bonus?: never } | { bonus: ApiMemberBonus; event?: never }) {
  const { i18n } = useTranslation()
  const lang = i18n.language as Language

  if (!bonus) {
    return (
      <Link href={`/events/${event.id}`} className={cn(ROW, "outline-none transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring")}>
        <Line icon={CalendarDays} tone="bg-blue-soft text-blue-ink" title={event.name} day={eventDay(event, lang)} />
        <ChevronRight className="size-4.5 shrink-0 text-ink-3 rtl:-scale-x-100" aria-hidden="true" />
      </Link>
    )
  }

  return (
    <div className={ROW}>
      <Line icon={Sparkle} tone="bg-yellow-soft text-yellow-ink" title={bonus.title} day={eventDay({ start_datetime: bonus.given_at, end_datetime: bonus.given_at }, lang)} />
      <span dir="ltr" className={cn("text-lg font-bold tabular-nums", bonus.points > 0 ? "text-green-ink" : bonus.points < 0 && "text-red-ink")}>
        {bonus.points > 0 ? `+${bonus.points}` : bonus.points}
      </span>
    </div>
  )
}
