import test from "node:test"
import assert from "node:assert/strict"
import { APP_STORE_ID, APP_STORE_URL } from "../lib/app-stores"
import {
  IOS_APP_ID,
  IOS_BUNDLE_ID,
  IOS_TEAM_ID,
  buildAppleAppSiteAssociation,
  eventAppArgument,
} from "../lib/universal-links"

test("iOS identifiers and App Store ID match the member app", () => {
  assert.equal(IOS_TEAM_ID, "7NN7W24VXR")
  assert.equal(IOS_BUNDLE_ID, "com.gdgq.app")
  assert.equal(IOS_APP_ID, "7NN7W24VXR.com.gdgq.app")
  assert.equal(APP_STORE_URL, `https://apps.apple.com/app/id${APP_STORE_ID}`)
})

test("AASA claims /events/* while excluding embedded Google Form routes first", () => {
  const aasa = buildAppleAppSiteAssociation()
  assert.equal(aasa.applinks.details.length, 1)

  const [detail] = aasa.applinks.details
  assert.deepEqual(detail.appIDs, ["7NN7W24VXR.com.gdgq.app"])

  const formIndex = detail.components.findIndex((c) => c["/"] === "/events/*/form" && c.exclude === true)
  const formSubIndex = detail.components.findIndex((c) => c["/"] === "/events/*/form/*" && c.exclude === true)
  const eventsIndex = detail.components.findIndex((c) => c["/"] === "/events/*" && !c.exclude)

  assert.ok(formIndex >= 0, "excludes /events/*/form")
  assert.ok(formSubIndex >= 0, "excludes /events/*/form/*")
  assert.ok(eventsIndex > formIndex && eventsIndex > formSubIndex, "exclusions appear before /events/*")
})

test("eventAppArgument builds canonical event URLs only for positive numeric IDs", () => {
  assert.equal(eventAppArgument("https://gdg-q.com/", "353"), "https://gdg-q.com/events/353")
  assert.equal(eventAppArgument("https://dev.gdg-q.com", 42), "https://dev.gdg-q.com/events/42")
  assert.equal(eventAppArgument("https://gdg-q.com", "0"), undefined)
  assert.equal(eventAppArgument("https://gdg-q.com", "abc"), undefined)
})
