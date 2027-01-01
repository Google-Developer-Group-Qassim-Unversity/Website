import assert from "node:assert/strict"
import { test } from "node:test"
import { attendedEveryDay } from "../lib/certificates"

const days = (...attended: boolean[]) => ({
  attendance_dates: attended.map((value, index) => ({ event_day_id: `day-${index + 1}`, date: `2026-10-0${index + 1}`, attended: value })),
})

test("a certificate needs every day", () => {
  assert.equal(attendedEveryDay(days(true)), true)
  assert.equal(attendedEveryDay(days(true, true)), true)
  assert.equal(attendedEveryDay(days(true, false)), false)
  assert.equal(attendedEveryDay(days()), false)
})
