import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { fitPages, visiblePages } from "../lib/flipbook"

const A4 = 1600 / 2264

describe("flipbook layout", () => {
  it("shows facing pages on a desktop and one page on an upright phone or tablet", () => {
    assert.equal(fitPages(1140, 630, A4).spread, true)
    assert.equal(fitPages(330, 360, A4).spread, false)
    assert.equal(fitPages(330, 600, A4).spread, false)
    assert.equal(fitPages(740, 900, A4).spread, false)
    assert.equal(fitPages(800, 300, A4).spread, true)
  })

  it("never draws pages past the space it has", () => {
    for (const [width, height] of [[1140, 630], [330, 600], [800, 300]]) {
      const fit = fitPages(width, height, A4)
      assert.ok(fit.pageWidth * (fit.spread ? 2 : 1) <= width)
      assert.ok(fit.pageHeight <= height)
    }
  })

  it("leaves the cover and an even last page on their own", () => {
    assert.deepEqual(visiblePages(0, 16, true), [1, 1])
    assert.deepEqual(visiblePages(1, 16, true), [2, 3])
    assert.deepEqual(visiblePages(2, 16, true), [2, 3])
    assert.deepEqual(visiblePages(15, 16, true), [16, 16])
    assert.deepEqual(visiblePages(3, 5, true), [4, 5])
    assert.deepEqual(visiblePages(4, 16, false), [5, 5])
  })
})
