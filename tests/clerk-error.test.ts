// Run with: npx tsx --test tests/clerk-error.test.ts
import assert from "node:assert/strict"
import { test } from "node:test"
import { clerkErrorKey } from "../lib/clerk-error"

test("a wrong code or password gets our own words", () => {
  assert.equal(clerkErrorKey({ errors: [{ code: "form_code_incorrect" }] }, "x"), "auth.entry.error.verifyCode")
  assert.equal(clerkErrorKey({ errors: [{ code: "form_password_incorrect" }] }, "x"), "auth.entry.error.wrongPassword")
})

test("anything else gets the fallback, never Clerk's English text", () => {
  assert.equal(clerkErrorKey({ errors: [{ code: "brand_new" }] }, "x"), "x")
  assert.equal(clerkErrorKey(new Error("offline"), "x"), "x")
  assert.equal(clerkErrorKey(null, "x"), "x")
})
