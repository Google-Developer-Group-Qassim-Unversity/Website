"use client"

import { Children } from "react"
import Link from "next/link"
import { CalendarDays, Clock, MapPin, Video } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { EventPoster } from "@/components/event-poster"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { ApiEventItem, ApiOpenEventItem } from "@/lib/api/types"
import { eventDay, eventTime, eventWhen } from "@/lib/event-dates"
import { eventPlace, getEffectiveRegistrationStatus, getEventPhase } from "@/lib/event-utils"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

type EventItem = ApiEventItem | ApiOpenEventItem

/** The one state a visitor needs: cancelled, live, or whether they can still register. */
export function EventState({ event }: { event: EventItem }) {
  const { t } = useTranslation()
  if (event.status === "cancelled") return <Badge variant="red">{t("eventDetail.status.cancelled")}</Badge>

  const phase = getEventPhase(event)
  if (phase === "ended") return <Badge variant="secondary">{t("eventDetail.status.ended")}</Badge>
  if (phase === "live") {
    return (
      <Badge variant="red">
        <span className="size-[7px] rounded-full bg-red motion-safe:animate-pulse" />
        {t("eventDetail.status.live")}
      </Badge>
    )
  }
  switch (getEffectiveRegistrationStatus(event)) {
    case "open":
      return <Badge variant="green"><span className="size-[7px] rounded-full bg-green" />{t("eventCard.open")}</Badge>
    case "not_open":
      return <Badge variant="yellow">{t("eventSignup.opensSoon")}</Badge>
    case "closed":
      return <Badge variant="secondary">{t("eventDetail.status.registrationClosed")}</Badge>
    case "none":
      return <Badge variant="green">{t("eventDetail.status.openToJoin")}</Badge>
  }
}

export function Fact({ icon: Icon, children }: { icon: typeof Clock; children: React.ReactNode }) {
  return (
    <span className="flex min-w-0 items-start gap-1.5">
      <Icon className="mt-[.28em] size-[15px] shrink-0 text-ink-3" aria-hidden="true" />
      <span className="min-w-0">{children}</span>
    </span>
  )
}

export function useEventFacts(event: EventItem) {
  const { i18n } = useTranslation()
  const lang = i18n.language as Language
  return {
    place: eventPlace(event),
    day: eventDay(event, lang),
    time: eventTime(event, lang),
    when: event.status === "cancelled" ? null : eventWhen(event, lang),
    PlaceIcon: event.location_type === "online" ? Video : MapPin,
  }
}

/**
 * A name or place, cut after some lines. It lines up with the page even when it is in the
 * other language; its "..." then hangs just outside the line, which is what the side room is for.
 */
export function Cut({ children, className }: { children: string; className: string }) {
  return <bdi className={cn("-mx-3 align-page px-3 wrap-break-word", className)}>{children}</bdi>
}

export const cardLink = "outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"

/** An event in a grid or a row: its poster, then the day, name, time and place. */
export function EventCard({ event, past = false }: { event: EventItem; past?: boolean }) {
  const { day, time, place, PlaceIcon } = useEventFacts(event)
  return (
    <article className="relative flex h-full flex-col rounded-[22px] bg-card p-2 pb-3.5 shadow-card transition-[translate,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-float motion-reduce:transition-none motion-reduce:hover:translate-y-0 lg:rounded-3xl lg:p-2.5 lg:pb-4">
      <EventPoster event={event} sizes="(max-width: 767px) 50vw, 280px" className="w-full rounded-[16px] lg:rounded-[18px]" />
      <p className="px-1.5 pt-2.5 text-sm font-bold text-blue-ink lg:px-2 lg:pt-3">{day}</p>
      <h3 className="px-1.5 pt-0.5 pb-1.5 text-base leading-[1.5] font-bold text-foreground lg:px-2 lg:text-lg">
        <Link href={`/events/${event.id}`} className={cardLink}>
          <Cut className="line-clamp-2">{event.name}</Cut>
        </Link>
      </h3>
      <div className="flex flex-col gap-0.5 px-1.5 text-sm sm:text-[15px] leading-normal text-ink-2 lg:px-2">
        {time ? <Fact icon={Clock}>{time}</Fact> : null}
        {place ? <Fact icon={PlaceIcon}><Cut className="line-clamp-2">{place}</Cut></Fact> : null}
      </div>
      {past && event.status !== "cancelled" ? null : (
        <div className="mt-auto px-1.5 pt-3 lg:px-2">
          <EventState event={event} />
        </div>
      )}
    </article>
  )
}

/** The only event on the calendar gets the width of the page, and two share it. */
export function EventWideCard({ event, half }: { event: EventItem; half?: boolean }) {
  const { t } = useTranslation()
  const { day, time, when, place, PlaceIcon } = useEventFacts(event)
  const canRegister = event.status !== "cancelled" && getEffectiveRegistrationStatus(event) === "open"
  return (
    <article className={cn("grid grid-cols-[116px_minmax(0,1fr)] items-start gap-x-3.5 gap-y-4 rounded-4xl bg-card p-3 shadow-card md:items-center md:p-3.5", half ? "md:grid-cols-[200px_minmax(0,1fr)] md:gap-x-6" : "md:grid-cols-[clamp(220px,26vw,300px)_minmax(0,1fr)] md:gap-x-10")}>
      <EventPoster event={event} sizes="(max-width: 767px) 116px, 300px" priority className="w-full rounded-xl md:row-span-2 md:rounded-[18px]" />
      <div className="min-w-0 pe-1 md:self-end md:pe-6">
        <div className="flex flex-wrap gap-1.5">
          <EventState event={event} />
          {when ? <Badge variant="secondary">{when}</Badge> : null}
        </div>
        <h3 className={cn("mt-1.5 mb-1 text-xl leading-[1.5] font-extrabold text-balance text-foreground ltr:tracking-tight md:mt-2.5 md:mb-2", half ? "md:text-2xl" : "md:text-[clamp(28px,3vw,38px)]")}>
          <Cut className="line-clamp-3">{event.name}</Cut>
        </h3>
        <div className="flex flex-col gap-1 text-[15px] md:text-base">
          <Fact icon={CalendarDays}>{day}</Fact>
          {time ? <Fact icon={Clock}>{time}</Fact> : null}
          {place ? <Fact icon={PlaceIcon}><Cut className="line-clamp-2">{place}</Cut></Fact> : null}
        </div>
        {event.description && !half ? <p className="mt-3 max-w-[56ch] max-md:hidden"><Cut className="line-clamp-3">{event.description}</Cut></p> : null}
      </div>
      <Button asChild size="lg" variant={canRegister ? "default" : "outline"} className="max-md:col-span-2 md:mb-2 md:justify-self-start md:self-start">
        <Link href={`/events/${event.id}`}>{t(canRegister ? "eventCard.register" : "eventCard.viewEvent")}</Link>
      </Button>
    </article>
  )
}

/** An event that is running now, as one line above the ones that are coming. */
export function EventLiveCard({ event }: { event: EventItem }) {
  const { t } = useTranslation()
  const { time, when, place, PlaceIcon } = useEventFacts(event)
  return (
    <article className="relative grid grid-cols-[84px_minmax(0,1fr)] items-start gap-3.5 rounded-4xl bg-card p-3 shadow-card transition-shadow hover:shadow-float md:grid-cols-[104px_minmax(0,1fr)_auto] md:items-center md:gap-6 md:p-3.5 md:pe-7">
      <EventPoster event={event} sizes="104px" className="w-full rounded-xl md:rounded-[16px]" />
      <div className="min-w-0">
        <div className="mb-1.5 flex flex-wrap gap-1.5">
          <EventState event={event} />
          {when ? <Badge variant="secondary">{when}</Badge> : null}
        </div>
        <h3 className="text-lg leading-[1.5] font-extrabold text-foreground md:text-xl">
          <Link href={`/events/${event.id}`} className={cardLink}>
            <Cut className="line-clamp-2">{event.name}</Cut>
          </Link>
        </h3>
        <div className="mt-1 flex flex-wrap gap-x-4.5 gap-y-0.5 text-[15px]">
          {time ? <Fact icon={Clock}>{time}</Fact> : null}
          {place ? <Fact icon={PlaceIcon}><Cut className="line-clamp-2">{place}</Cut></Fact> : null}
        </div>
      </div>
      <Button asChild variant="outline" className="max-md:hidden" tabIndex={-1} aria-hidden="true">
        <span>{t("eventCard.viewEvent")}</span>
      </Button>
    </article>
  )
}

/** A row of posters that scrolls sideways on a phone, where a grid would leave each one too small. */
export function EventRow({ children }: { children: React.ReactNode }) {
  const count = Children.count(children)
  return (
    <div
      className={cn(
        "grid gap-3 lg:gap-5",
        count === 3 ? "md:grid-cols-3 lg:max-w-[75%]" : "md:grid-cols-4",
        "max-md:-mx-4 max-md:-mt-2 max-md:-mb-7 max-md:flex max-md:snap-x max-md:overflow-x-auto max-md:px-4 max-md:pt-2 max-md:pb-8 max-md:scrollbar-hide max-md:*:w-50 max-md:*:shrink-0 max-md:*:snap-start max-md:*:scroll-ms-4",
      )}
    >
      {children}
    </div>
  )
}
