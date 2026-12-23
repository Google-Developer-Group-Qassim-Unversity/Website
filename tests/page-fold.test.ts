import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { backTransform, cut, foldBetween, mirrored, reachable, type Point } from "../lib/page-fold"

const size = { width: 600, height: 850 }
const page = [
  { x: 0, y: 0 },
  { x: 600, y: 0 },
  { x: 600, y: 850 },
  { x: 0, y: 850 },
]

function apply([a, b, c, d, e, f]: number[], { x, y }: Point): Point {
  return { x: a * x + c * y + e, y: b * x + d * y + f }
}

function near(actual: Point, expected: Point) {
  assert.ok(Math.hypot(actual.x - expected.x, actual.y - expected.y) < 0.01, JSON.stringify({ actual, expected }))
}

describe("page fold", () => {
  it("carries the corner to the pointer, from either side of the spine", () => {
    for (const side of [1, -1]) {
      const corner = { x: side * 600, y: 850 }
      const pointer = { x: side * 120, y: 700 }
      // Once turned, that corner lies as far out on the other side.
      near(apply(backTransform(foldBetween(corner, pointer)!), { x: -corner.x, y: 850 }), pointer)
    }
  })

  it("lays the back of the page flat once it is all the way over", () => {
    const fold = foldBetween({ x: 600, y: 850 }, { x: -600, y: 850 })!
    near(apply(backTransform(fold), { x: -200, y: 300 }), { x: -200, y: 300 })
    // Nothing of the front is left lying on its own side.
    assert.ok(cut(page, fold, false).every(({ x }) => x < 0.01))
  })

  it("lifts only the corner while the fold is small", () => {
    const fold = foldBetween({ x: 600, y: 850 }, { x: 572, y: 822 })!
    const lifted = cut(page, fold, true)
    assert.equal(lifted.length, 3)
    assert.ok(lifted.every(({ x, y }) => x >= 571.9 && y >= 821.9))
    assert.equal(cut(page, fold, false).length, 5)
    assert.equal(mirrored(fold).normal.x, -fold.normal.x)
  })

  it("does not fold a page that has not moved, or stretch one pulled too far", () => {
    assert.equal(foldBetween({ x: 600, y: 850 }, { x: 600, y: 850 }), null)
    const held = reachable({ x: 900, y: 1400 }, size, true)
    assert.ok(Math.hypot(held.x, held.y - 850) <= 600.01)
    assert.ok(Math.hypot(held.x, held.y) <= Math.hypot(600, 850) + 0.01)
  })
})
