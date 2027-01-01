import assert from "node:assert/strict"
import { afterEach, mock, test } from "node:test"

process.env.NEXT_PUBLIC_BACKEND_API_URL = "https://api.test"
process.env.NEXT_PUBLIC_THIS_APP_URL = "https://site.test"

const ask = async (answer: () => Promise<Response>) => {
  mock.method(globalThis, "fetch", answer)
  mock.method(console, "error", () => {})
  return (await import("../lib/projects-switch")).projectsEnabled()
}

afterEach(() => mock.restoreAll())

test("projects follow the switch", async () => {
  assert.equal(await ask(async () => Response.json({ enabled: true })), true)
  assert.equal(await ask(async () => Response.json({ enabled: false })), false)
})

test("a switch that can't be read is off", async () => {
  assert.equal(await ask(async () => { throw new Error("offline") }), false)
  assert.equal(await ask(async () => Response.json({ enabled: true }, { status: 500 })), false)
  assert.equal(await ask(async () => new Response("<html>")), false)
  assert.equal(await ask(async () => Response.json({ enabled: "yes" })), false)
})
