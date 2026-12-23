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
}

const dayOf = (iso: string) => iso.slice(0, 10)
const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000
const today = (now: number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(now)

/** An event that ends after midnight still belongs to the evening it started. */
const isOneEvening = ({ start_datetime, end_datetime }: EventTimes) =>
  dayOf(start_datetime) === dayOf(end_datetime) ||
  Date.parse(end_datetime) - Date.parse(start_datetime) < 24 * 3_600_000

/** "27 ديسمبر", or "4 – 5 ديسمبر" over several days. "long" adds the weekday, and the year when it isn't this one. */
export function eventDay(event: EventTimes, lang: Language, style: "short" | "long" = "short"): string {
  const start = new Date(event.start_datetime)
  const end = new Date(event.end_datetime)
  const year = style === "long" && event.start_datetime.slice(0, 4) !== today(Date.now()).slice(0, 4) ? "numeric" : undefined
  const format = new Intl.DateTimeFormat(locale(lang), { day: "numeric", month: "long", year })
  if (isOneEvening(event)) {
    if (style === "short") return format.format(start)
    return `${new Intl.DateTimeFormat(locale(lang), { weekday: "long" }).format(start)} ${format.format(start)}`
  }
  if (start.getMonth() === end.getMonth()) return `${start.getDate()} – ${format.format(end)}`
  return `${format.format(start)} – ${format.format(end)}`
}

/** "5:00 – 7:00 م". The half of the day is said once when both times share it. */
export function eventTime({ start_datetime, end_datetime }: EventTimes, lang: Language): string {
  const clock = (iso: string) => {
    const date = new Date(iso)
    const pm = date.getHours() >= 12
    return {
      time: `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")}`,
      half: lang === "ar" ? (pm ? "م" : "ص") : pm ? "PM" : "AM",
    }
  }
  const start = clock(start_datetime)
  const end = clock(end_datetime)
  return start.half === end.half
    ? `${start.time} – ${end.time} ${end.half}`
    : `${start.time} ${start.half} – ${end.time} ${end.half}`
}

/** "بعد 4 أيام" before it starts, "اليوم 2 من 3" while a longer one runs, nothing otherwise. */
export function eventWhen(event: EventTimes, lang: Language, now: number = Date.now()): string | null {
  const start = dayNumber(dayOf(event.start_datetime))
  const end = isOneEvening(event) ? start : dayNumber(dayOf(event.end_datetime))
  const current = dayNumber(today(now))
  if (current > end) return null
  if (end > start && current >= start) {
    const day = current - start + 1
    const days = end - start + 1
    return lang === "ar" ? `اليوم ${day} من ${days}` : `Day ${day} of ${days}`
  }
  const left = start - current
  if (lang === "en") return left === 0 ? "Today" : left === 1 ? "Tomorrow" : `In ${left} days`
  if (left <= 2) return ["اليوم", "بكرة", "بعد يومين"][left]
  return `بعد ${countAr(left, "أيام", "يوم")}`
}

/** Arabic counts: 3 to 10 take the plural, the rest the singular. */
export function countAr(n: number, few: string, many: string): string {
  const rest = n % 100
  return `${n.toLocaleString("en-US")} ${rest >= 3 && rest <= 10 ? few : many}`
}
