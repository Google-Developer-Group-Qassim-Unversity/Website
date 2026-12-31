import assert from "node:assert/strict"
import test from "node:test"
import { countAr, eventDay, eventTime, eventWhen, isDaily } from "../lib/event-dates"
import { eventPlace } from "../lib/event-utils"
import { findMember, matchesName, withPlaces } from "../lib/ranking"

test("equal points share a place and the next place is skipped", () => {
  const places = withPlaces([{ p: 5 }, { p: 9 }, { p: 5 }, { p: 1 }], (row) => row.p)
  assert.deepEqual(places.map((row) => row.place), [1, 2, 2, 4])
})

const camp = { start_datetime: "2026-12-22T16:30:00", end_datetime: "2026-12-24T18:30:00" }
const lateNight = { start_datetime: "2026-12-22T21:00:00", end_datetime: "2026-12-23T01:00:00" }
const at = (iso: string) => Date.parse(`${iso}+03:00`)

test("days, times and the countdown", () => {
  assert.equal(eventDay(camp, "ar"), "22 – 24 ديسمبر")
  assert.equal(eventDay(lateNight, "en"), "22 December")
  assert.equal(eventTime(camp, "ar"), "4:30 – 6:30\u00a0م")
  assert.equal(eventTime(lateNight, "en"), "9:00\u00a0PM – 1:00\u00a0AM")
  assert.equal(eventWhen(camp, "ar", at("2026-12-23T05:00:00")), "اليوم 2 من 3")
  assert.equal(eventWhen(camp, "ar", at("2026-12-18T23:59:00")), "بعد 4 أيام")
  assert.equal(eventWhen(camp, "ar", at("2026-12-21T00:30:00")), "بكرة")
  assert.equal(eventWhen(camp, "ar", at("2026-12-25T00:30:00")), null)
})

const on = (dates: string[], hours: [string, string][] = []) => {
  const days = dates.map((date, i) => {
    const [from, to] = hours[i] ?? ["18:00", "20:00"]
    return { date, starts_at: `${date}T${from}:00`, ends_at: `${date}T${to}:00` }
  })
  return { start_datetime: days[0].starts_at, end_datetime: days.at(-1)!.ends_at, days }
}

test("days apart are named one by one, never as a range", () => {
  const thisYear = new Date().getFullYear()
  const d = (monthDay: string) => `${thisYear}-${monthDay}`
  const two = on([d("02-07"), d("02-09")])
  const weekday = (date: string) => new Intl.DateTimeFormat("ar", { weekday: "long", timeZone: "UTC" }).format(new Date(date))
  assert.equal(eventDay(two, "ar"), "7 و9 فبراير")
  assert.equal(eventDay(two, "ar", "long"), `${weekday(d("02-07"))} 7 و${weekday(d("02-09"))} 9 فبراير`)
  assert.equal(eventDay(two, "en"), "7 and 9 February")
  const four = on([d("02-07"), d("02-09"), d("02-12"), d("02-14")])
  assert.equal(eventDay(four, "ar", "long"), "7 و9 و12 و14 فبراير")
  assert.equal(eventDay(on([d("02-07"), d("02-08"), d("02-11")]), "en"), "7 – 8 and 11 February")
  assert.equal(eventDay(on([d("02-27"), d("03-02")]), "ar"), "27 فبراير و2 مارس")
  assert.equal(eventDay(on([d("02-07"), d("02-08")]), "ar"), "7 – 8 فبراير")
})

test("on a free day between, the event says when its next day is", () => {
  const event = on(["2027-02-07", "2027-02-10"])
  assert.equal(eventWhen(event, "ar", at("2027-02-06T10:00:00")), "بكرة")
  assert.equal(eventWhen(event, "ar", at("2027-02-07T10:00:00")), "اليوم 1 من 2")
  assert.equal(eventWhen(event, "ar", at("2027-02-08T10:00:00")), "اليوم 2 من 2 بعد يومين")
  assert.equal(eventWhen(event, "en", at("2027-02-09T10:00:00")), "Day 2 of 2 tomorrow")
  assert.equal(eventWhen(event, "ar", at("2027-02-10T10:00:00")), "اليوم 2 من 2")
  assert.equal(eventWhen(event, "ar", at("2027-02-11T10:00:00")), null)
})

test("every day is only said of days in a row at one time", () => {
  assert.equal(isDaily(on(["2027-02-07", "2027-02-08"])), true)
  assert.equal(isDaily(on(["2027-02-07", "2027-02-09"])), false)
  assert.equal(isDaily(on(["2027-02-07"])), false)
  const uneven = on(["2027-02-07", "2027-02-08"], [["18:00", "20:00"], ["16:00", "17:00"]])
  assert.equal(isDaily(uneven), false)
  assert.equal(eventTime(uneven, "ar", at("2027-02-08T10:00:00")), "4:00 – 5:00\u00a0م")
})

test("Arabic counts", () => {
  assert.equal(countAr(8, "أقسام", "قسم"), "8 أقسام")
  assert.equal(countAr(1284, "أعضاء", "عضو"), "1,284 عضو")
})

test("a member is found by student number before name, and a search needs every word", () => {
  const rows = [{ name: "Sara Ali", uniId: "1" }, { name: "Sara Omar", uniId: "2" }]
  assert.equal(findMember(rows, { uniId: "2", name: "Sara Ali" }), rows[1])
  assert.equal(findMember(rows, { uniId: "9", name: "sara ali" }), rows[0])
  assert.equal(findMember(rows, {}), undefined)
  assert.equal(matchesName("سارة علي العمري", "علي سارة"), true)
  assert.equal(matchesName("سارة علي العمري", "علي نورة"), false)
})

test("an old event saved from midnight to midnight has no time to show", () => {
  const untimed = { start_datetime: "2025-09-14T00:00:00", end_datetime: "2025-09-14T00:00:00" }
  assert.equal(eventTime(untimed, "ar"), null)
  assert.equal(eventTime({ ...untimed, start_datetime: "2025-09-14T21:00:00", end_datetime: "2025-09-15T00:00:00" }, "en"), "9:00\u00a0PM – 12:00\u00a0AM")
})

test("a place that was never filled in is not shown", () => {
  assert.equal(eventPlace({ location: "unkown" }), null)
  assert.equal(eventPlace({ location: " Unknown " }), null)
  assert.equal(eventPlace({ location: "none" }), null)
  assert.equal(eventPlace({ location: null }), null)
  assert.equal(eventPlace({ location: "بيت الثقافة" }), "بيت الثقافة")
})
