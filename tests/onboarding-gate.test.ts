import assert from "node:assert/strict"
import { test } from "node:test"
import { requiresOnboarding } from "../lib/onboarding-gate"

test("API routes answer a member who has not finished onboarding, instead of sending the form's page", () => {
  for (const path of ["/api/access/me", "/api/wallet/me", "/api/wallet/some-uuid", "/api/wallet/pass", "/api/revalidate"]) {
    assert.equal(requiresOnboarding(path), false, path)
  }
})

test("the form, the policies, support and the app link stay open", () => {
  for (const path of ["/onboarding", "/privacy", "/terms", "/support", "/app"]) {
    assert.equal(requiresOnboarding(path), false, path)
  }
})

test("every other page still sends them to the form", () => {
  for (const path of ["/", "/events", "/wallet", "/profile", "/p/editor", "/apiary", "/app/other", "/terms/old"]) {
    assert.equal(requiresOnboarding(path), true, path)
  }
})
