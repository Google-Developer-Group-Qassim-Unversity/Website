import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { getPersonalSignInStatus, hasOnlyUniversitySignIn } from "../lib/personal-signin-status"

describe("getPersonalSignInStatus", () => {
  it("flags a 9-digit QU email account without Google as needs_google", () => {
    assert.equal(
      getPersonalSignInStatus({
        primaryEmailAddress: { emailAddress: "431234567@qu.edu.sa" },
        externalAccounts: [],
      }),
      "needs_google",
    )
  })

  it("matches QU domain case-insensitively", () => {
    assert.equal(
      getPersonalSignInStatus({
        primaryEmailAddress: { emailAddress: "431234567@QU.EDU.SA" },
        externalAccounts: [],
      }),
      "needs_google",
    )
  })

  it("keeps needs_google when a Google link is unfinished or unverified", () => {
    assert.equal(
      getPersonalSignInStatus({
        primaryEmailAddress: { emailAddress: "431234567@qu.edu.sa" },
        externalAccounts: [
          {
            provider: "google",
            emailAddress: "student@gmail.com",
            verification: { status: "unverified" },
          },
        ],
      }),
      "needs_google",
    )
    assert.equal(
      getPersonalSignInStatus({
        primaryEmailAddress: { emailAddress: "431234567@qu.edu.sa" },
        externalAccounts: [
          {
            provider: "google",
            emailAddress: "student@gmail.com",
            verification: null,
          },
        ],
      }),
      "needs_google",
    )
  })

  it("keeps needs_google when a verified Google account still uses a @qu.edu.sa address", () => {
    assert.equal(
      getPersonalSignInStatus({
        primaryEmailAddress: { emailAddress: "431234567@qu.edu.sa" },
        externalAccounts: [
          {
            provider: "google",
            emailAddress: "431234567@qu.edu.sa",
            verification: { status: "verified" },
          },
        ],
      }),
      "needs_google",
    )
  })

  it("reports google_connected once a verified personal Google account is linked, even before primary email promotion", () => {
    assert.equal(
      getPersonalSignInStatus({
        primaryEmailAddress: { emailAddress: "431234567@qu.edu.sa" },
        externalAccounts: [
          {
            provider: "google",
            emailAddress: "student@gmail.com",
            verification: { status: "verified" },
          },
        ],
      }),
      "google_connected",
    )
  })

  it("reports google_connected for users who signed in directly with Google", () => {
    assert.equal(
      getPersonalSignInStatus({
        primaryEmailAddress: { emailAddress: "student@gmail.com" },
        externalAccounts: [
          {
            provider: "google",
            emailAddress: "student@gmail.com",
            verification: { status: "verified" },
          },
        ],
      }),
      "google_connected",
    )
  })

  it("returns other when user is missing or uses a non-QU email without Google", () => {
    assert.equal(getPersonalSignInStatus(null), "other")
    assert.equal(
      getPersonalSignInStatus({
        primaryEmailAddress: { emailAddress: "member@example.com" },
        externalAccounts: [],
      }),
      "other",
    )
  })
})

describe("hasOnlyUniversitySignIn", () => {
  const university = { emailAddress: "431234567@qu.edu.sa", verification: { status: "verified", strategy: "email_code" } }
  const member = { primaryEmailAddress: university, emailAddresses: [university], externalAccounts: [] }
  const withEmail = (strategy: string) => ({
    ...member,
    emailAddresses: [university, { emailAddress: "me@gmail.com", verification: { status: "verified", strategy } }],
  })

  it("is true with nothing but the university email", () => {
    assert.equal(hasOnlyUniversitySignIn(member), true)
  })

  it("is false once a personal Google account, Apple or a proven personal address is there", () => {
    const google = { provider: "google", emailAddress: "me@gmail.com", verification: { status: "verified" } }
    assert.equal(hasOnlyUniversitySignIn({ ...member, externalAccounts: [google] }), false)
    assert.equal(hasOnlyUniversitySignIn({ ...member, externalAccounts: [{ provider: "apple" }] }), false)
    assert.equal(hasOnlyUniversitySignIn(withEmail("email_code")), false)
  })

  it("ignores a personal address nobody proved", () => {
    assert.equal(hasOnlyUniversitySignIn(withEmail("admin")), true)
  })

  it("is false for a signed-out visitor or a personal account", () => {
    assert.equal(hasOnlyUniversitySignIn(null), false)
    assert.equal(hasOnlyUniversitySignIn({ primaryEmailAddress: { emailAddress: "me@gmail.com" } }), false)
  })
})
