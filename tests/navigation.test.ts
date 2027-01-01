import assert from "node:assert/strict"
import test from "node:test"
import { barItems, certificatesItem, isCurrent, isUnderMore, navGroups, tabItems, yourItems } from "../lib/navigation"
import { resources } from "../lib/translations"

const panel = (projects: boolean) => [...yourItems, ...navGroups(projects).flatMap((group) => group.items)]

test("the bar leads with events, leaderboard and magazines", () => {
  assert.deepEqual(barItems.map((item) => item.href), ["/events", "/leaderboard", "/magazines"])
})

const pages = ["/club-structure", "/events", "/how", "/leaderboard", "/magazines", "/profile", "/wallet"]

test("every page is in the panel, and projects are nowhere while they are off", () => {
  assert.deepEqual(panel(false).map((item) => item.href).sort(), pages)
  assert.ok(![...barItems, ...tabItems].some((item) => item.href === "/projects"))
})

test("projects switched on are one more row in the panel", () => {
  assert.deepEqual(panel(true).map((item) => item.href).sort(), [...pages, "/projects"].sort())
})

test("a page marks its own link, or More when it has none", () => {
  const [events, leaderboard] = barItems
  assert.ok(isCurrent("/events/563", events))
  assert.ok(isCurrent("/members/12", leaderboard))
  const bar = [...barItems, certificatesItem]
  assert.ok(isUnderMore("/how", bar))
  assert.ok(isUnderMore("/wallet", bar))
  assert.ok(!isUnderMore("/profile", bar))
  assert.ok(!isUnderMore("/events", bar))
  assert.ok(isUnderMore("/magazines/3", tabItems))
  assert.ok(!isUnderMore("/", tabItems))
})

test("every label exists in both languages", () => {
  const keys = [...panel(true), ...tabItems].flatMap((item) => [item.labelKey, item.hintKey ?? item.labelKey]).concat(navGroups(true).map((group) => group.titleKey))
  for (const lang of ["ar", "en"] as const) {
    const strings = resources[lang].translation as Record<string, string>
    for (const key of keys) assert.ok(strings[key], `${lang} ${key}`)
  }
})
