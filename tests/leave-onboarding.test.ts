import assert from "node:assert/strict"
import { test } from "node:test"
import { leaveOnboarding } from "../lib/leave-onboarding"

test("a new member leaves onboarding with a full page load", () => {
  const loaded: string[] = []
  const location = { assign: (url: string | URL) => void loaded.push(String(url)) }
  leaveOnboarding(null, location)
  leaveOnboarding("https://admin.gdg-q.com/events", location)
  assert.deepEqual(loaded, ["/", "https://admin.gdg-q.com/events"])
})
