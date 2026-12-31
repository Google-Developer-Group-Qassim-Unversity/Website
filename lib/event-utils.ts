import type {
  ApiEventItem,
  EffectiveRegistrationStatus,
  EventPhase,
} from "./api/types"
import type { Language } from "./translations"

// 'none' and 'hidden' are internal-only events that should never surface publicly.
export function isPublicEventLocation(locationType: string): boolean {
  return locationType !== "none" && locationType !== "hidden"
}

export function getEventPhase(
  event: { phase?: EventPhase | null; start_datetime: string; end_datetime: string },
  now: number = Date.now(),
): EventPhase {
  if (event.phase === "upcoming" || event.phase === "live" || event.phase === "ended") {
    return event.phase
  }
  const start = new Date(event.start_datetime).getTime()
  const end = new Date(event.end_datetime).getTime()
  if (now < start) return "upcoming"
  if (now <= end) return "live"
  return "ended"
}

export function isEventPast(
  event: { phase?: EventPhase | null; end_datetime: string },
  now: number = Date.now(),
): boolean {
  if (event.phase === "ended") return true
  if (event.phase === "upcoming" || event.phase === "live") return false
  return new Date(event.end_datetime).getTime() < now
}

export function getEffectiveRegistrationStatus(
  event: Pick<
    ApiEventItem,
    | "status"
    | "phase"
    | "end_datetime"
    | "form_type"
    | "registration_status"
    | "effective_registration_status"
    | "is_registration_open"
  >,
  now: number = Date.now(),
): EffectiveRegistrationStatus {
  if (event.effective_registration_status) {
    return event.effective_registration_status
  }
  if (!event.form_type || event.form_type === "none") {
    return "none"
  }
  if (event.is_registration_open === true) {
    return "open"
  }
  if (event.status === "cancelled") {
    return "closed"
  }
  if (event.status === "draft") {
    return "not_open"
  }
  if (isEventPast(event, now) || event.registration_status === "closed") {
    return "closed"
  }
  if (!event.registration_status || event.registration_status === "not_open") {
    return "not_open"
  }
  return "open"
}

export function isRegistrationOpen(
  event: Pick<
    ApiEventItem,
    | "status"
    | "phase"
    | "end_datetime"
    | "form_type"
    | "registration_status"
    | "effective_registration_status"
    | "is_registration_open"
  >,
  now: number = Date.now(),
): boolean {
  if (typeof event.is_registration_open === "boolean") {
    return event.is_registration_open
  }
  return getEffectiveRegistrationStatus(event, now) === "open"
}

export function isUpcomingOrLivePublicEvent(
  event: Pick<ApiEventItem, "status" | "location_type" | "phase" | "end_datetime">,
  now: number = Date.now(),
): boolean {
  return (
    event.status === "published" &&
    isPublicEventLocation(event.location_type) &&
    !isEventPast(event, now)
  )
}

export function isPastPublicEvent(
  event: Pick<ApiEventItem, "status" | "location_type" | "phase" | "end_datetime">,
  now: number = Date.now(),
): boolean {
  return (
    event.status === "published" &&
    isPublicEventLocation(event.location_type) &&
    isEventPast(event, now)
  )
}

export function formatEventDateTimeShort(dateString: string | null | undefined, lang: Language): string | null {
  if (!dateString) return null
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return null

  const locale = lang === "ar" ? "ar-SA" : "en-US"
  const datePart = date.toLocaleDateString(locale, {
    month: "short",
    day: "numeric",
    numberingSystem: "latn",
  })
  let timePart = date.toLocaleTimeString(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    numberingSystem: "latn",
  })
  if (lang === "ar") {
    timePart = timePart.replace(/AM/gi, "صباحاً").replace(/PM/gi, "مساءً")
    return `${datePart}، ${timePart}`
  }
  return `${datePart}, ${timePart}`
}

/** Riyadh wall time as Google Calendar links write it (YYYYMMDDTHHMMSS); `ctz` names the zone. */
function toGoogleCalendarTime(iso: string): string {
  return iso.slice(0, 19).replace(/[-:]/g, "")
}

/**
 * One entry on every day of the event and none between them. Google's link takes a rule and not a list of
 * dates, so the days are said by their number in the month: "7 and 9, twice". Days months apart can't be
 * said that way when a number comes up in between; the entry is then on the first day only.
 */
function repeatRule(dates: string[]): string | null {
  if (dates.length < 2) return null
  const numbers = new Set(dates.map((date) => Number(date.slice(8))))
  let matches = 0
  for (let day = Date.parse(dates[0]); day <= Date.parse(dates[dates.length - 1]); day += 86_400_000) {
    if (numbers.has(new Date(day).getUTCDate())) matches++
  }
  if (matches !== dates.length) return null
  return `RRULE:FREQ=DAILY;BYMONTHDAY=${[...numbers].join(",")};COUNT=${dates.length}`
}

/**
 * Builds a Google Calendar "add event" URL (calendar.google.com/render) that pre-fills
 * the event's title, time, location and description. No auth/API access required.
 *
 * When a meeting_url is present, it's put in the location field: Google Calendar
 * auto-detects meet.google.com links there and renders a "Join with Google Meet"
 * button on the saved event, not just a plain text location.
 */
export function buildGoogleCalendarUrl(event: {
  name: string
  description?: string | null
  location?: string | null
  meeting_url?: string | null
  start_datetime: string
  end_datetime: string
  days?: { date: string; starts_at: string; ends_at: string }[] | null
}): string {
  const first = event.days?.[0]
  const start = toGoogleCalendarTime(first?.starts_at ?? event.start_datetime)
  const end = toGoogleCalendarTime(first?.ends_at ?? event.end_datetime)

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.name,
    dates: `${start}/${end}`,
    ctz: "Asia/Riyadh",
  })

  const recur = repeatRule(event.days?.map((day) => day.date) ?? [])
  if (recur) params.set("recur", recur)

  const details = [event.description, event.meeting_url].filter(Boolean).join("\n\n")
  if (details) params.set("details", details)

  const location = event.meeting_url || eventPlace(event)
  if (location) params.set("location", location)

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

/** An event's place, or nothing when the club never filled it in ("unkown" is how the imported events spell it). */
export function eventPlace(event: { location?: string | null }): string | null {
  const place = event.location?.trim()
  return place && !/^(none|unknown|unkown)$/i.test(place) ? place : null
}
