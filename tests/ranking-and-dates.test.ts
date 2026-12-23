import assert from "node:assert/strict"
import test from "node:test"
import { countAr, eventDay, eventTime, eventWhen } from "../lib/event-dates.ts"
import { withPlaces } from "../lib/ranking.ts"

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
  assert.equal(eventTime(camp, "ar"), "4:30 – 6:30 م")
  assert.equal(eventTime(lateNight, "en"), "9:00 PM – 1:00 AM")
  assert.equal(eventWhen(camp, "ar", at("2026-12-23T05:00:00")), "اليوم 2 من 3")
  assert.equal(eventWhen(camp, "ar", at("2026-12-18T23:59:00")), "بعد 4 أيام")
  assert.equal(eventWhen(camp, "ar", at("2026-12-21T00:30:00")), "بكرة")
  assert.equal(eventWhen(camp, "ar", at("2026-12-25T00:30:00")), null)
})

test("Arabic counts", () => {
  assert.equal(countAr(8, "أقسام", "قسم"), "8 أقسام")
  assert.equal(countAr(1284, "أعضاء", "عضو"), "1,284 عضو")
})
