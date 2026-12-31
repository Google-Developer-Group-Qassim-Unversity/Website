import type { Language } from "./translations"

/**
 * Event dates as a member says them: Gregorian, Latin digits, no year. The API
 * sends Riyadh time with no offset, so the same text comes out on the server
 * and in the browser.
 */
const locale = (lang: Language) => (lang === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB")

interface EventTimes {
  start_datetime: string
  end_datetime: string
  /** The event's days. They can have free days between them, which start and end don't say. */
  days?: EventDay[] | null
}

type EventDay = { date: string; starts_at: string; ends_at: string }

const dayOf = (iso: string) => iso.slice(0, 10)
const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000
const dayAt = (number: number) => new Date(number * 86_400_000).toISOString().slice(0, 10)
const today = (now: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(now)

/** The dates of an event that came without its days: every one from start to end. */
function datesBetween(start: string, end: string): string[] {
  // An event that ends after midnight still belongs to the evening it started.
  if (Date.parse(end) - Date.parse(start) < 24 * 3_600_000) return [dayOf(start)]
  const first = dayNumber(dayOf(start))
  return Array.from({ length: dayNumber(dayOf(end)) - first + 1 }, (_, i) => dayAt(first + i))
}

export function eventDates(event: EventTimes): string[] {
  return event.days?.length ? event.days.map((day) => day.date).sort() : datesBetween(event.start_datetime, event.end_datetime)
}

/** The dates as stretches in a row, each its first and last. */
function stretches(dates: string[]): [string, string][] {
  const found: [string, string][] = []
  for (const date of dates) {
    const last = found.at(-1)
    if (last && dayNumber(date) - dayNumber(last[1]) === 1) last[1] = date
    else found.push([date, date])
  }
  return found
}

/** Several days in a row at the same time, so "every day" is true of them. */
export function isDaily(event: EventTimes): boolean {
  const dates = eventDates(event)
  const times = new Set(event.days?.map((day) => day.starts_at.slice(11) + day.ends_at.slice(11)))
  return dates.length > 1 && stretches(dates).length === 1 && times.size <= 1
}

export function eventDay(event: EventTimes, lang: Language, style: "short" | "long" = "short"): string {
  return datesText(eventDates(event), lang, style)
}

/**
 * "27 ديسمبر", "4 – 5 ديسمبر" for days in a row, "7 و9 فبراير" for days apart. "long" adds the
 * weekdays where they fit ("الأحد 7 والثلاثاء 9 فبراير"), and the year when it isn't this one.
 */
export function datesText(dates: string[], lang: Language, style: "short" | "long" = "short"): string {
  const groups = stretches(dates)
  const said = (options: Intl.DateTimeFormatOptions, date: string) =>
    new Intl.DateTimeFormat(locale(lang), { timeZone: "UTC", ...options }).format(new Date(`${date}T00:00:00Z`))
  const year = style === "long" && dates[0].slice(0, 4) !== today(Date.now()).slice(0, 4)
  const sameMonth = (a: string, b?: string) => a.slice(0, 7) === b?.slice(0, 7)

  const parts = groups.map(([first, last], i) => {
    const next = groups[i + 1]?.[0]
    // A month is said once, after the last of its days.
    const end = sameMonth(last, next)
      ? said({ day: "numeric" }, last)
      : said({ day: "numeric", month: "long", year: year && !next ? "numeric" : undefined }, last)
    if (first === last) return style === "long" && groups.length <= 2 ? `${said({ weekday: "long" }, first)} ${end}` : end
    return `${said(sameMonth(first, last) ? { day: "numeric" } : { day: "numeric", month: "long" }, first)} – ${end}`
  })
  if (lang === "ar") return parts.join(" و")
  return parts.length < 2 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`
}

const isMidnight = (iso: string) => iso.slice(11, 16) === "00:00"

/**
 * "5:00 – 7:00 م", of the day running now or the next one. The half of the day is said once when both times share it.
 * Nothing when it runs from midnight to midnight: that is an old event saved without its time.
 */
export function eventTime(event: EventTimes, lang: Language, now: number = Date.now()): string | null {
  const days = [...(event.days ?? [])].sort((a, b) => a.starts_at.localeCompare(b.starts_at))
  const day = days.find(({ ends_at }) => Date.parse(`${ends_at}+03:00`) >= now) ?? days.at(-1)
  const clock = (iso: string) => {
    const date = new Date(iso)
    const pm = date.getHours() >= 12
    return {
      time: `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")}`,
      half: lang === "ar" ? (pm ? "م" : "ص") : pm ? "PM" : "AM",
    }
  }
  const [startsAt, endsAt] = [day?.starts_at ?? event.start_datetime, day?.ends_at ?? event.end_datetime]
  if (isMidnight(startsAt) && isMidnight(endsAt)) return null
  const start = clock(startsAt)
  const end = clock(endsAt)
  // A time never leaves its half of the day on the line before, so the space between them can't break.
  return start.half === end.half
    ? `${start.time} – ${end.time}\u00a0${end.half}`
    : `${start.time}\u00a0${start.half} – ${end.time}\u00a0${end.half}`
}

/**
 * "بعد 4 أيام" before it starts and "اليوم 2 من 3" on one of its days. On a free day between them,
 * which day is next and when: "اليوم 2 من 3 بكرة". Nothing once it is over.
 */
export function eventWhen(event: EventTimes, lang: Language, now: number = Date.now()): string | null {
  const dates = eventDates(event)
  const current = dayNumber(today(now))
  const index = dates.findIndex((date) => dayNumber(date) >= current)
  if (index < 0) return null
  const left = dayNumber(dates[index]) - current
  const which = lang === "ar" ? `اليوم ${index + 1} من ${dates.length}` : `Day ${index + 1} of ${dates.length}`
  if (dates.length > 1 && left === 0) return which
  const countdown =
    lang === "en"
      ? left === 0 ? "Today" : left === 1 ? "Tomorrow" : `In ${left} days`
      : left <= 2 ? ["اليوم", "بكرة", "بعد يومين"][left] : `بعد ${countAr(left, "أيام", "يوم")}`
  return index === 0 ? countdown : `${which} ${lang === "en" ? countdown.toLowerCase() : countdown}`
}

/** Arabic counts: 3 to 10 take the plural, the rest the singular. */
export function countAr(n: number, few: string, many: string): string {
  const rest = n % 100
  return `${n.toLocaleString("en-US")} ${rest >= 3 && rest <= 10 ? few : many}`
}
