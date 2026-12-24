import assert from "node:assert/strict"
import { test } from "node:test"
import { galleryHref, readGalleryFilters, TILE_SPAN, wallColours, wallLayout } from "../lib/projects"

const COUNTS = Array.from({ length: 60 }, (_, i) => i + 1)

test("a wall has a tile for each project and fills its last row", () => {
  for (const count of COUNTS) {
    const sizes = wallLayout(count)
    assert.equal(sizes.length, count)
    for (const [screen, columns] of [["desktop", 4], ["phone", 2]] as const) {
      const cells = sizes.reduce((sum, size) => sum + TILE_SPAN[size][screen][0] * TILE_SPAN[size][screen][1], 0)
      assert.equal(cells % columns, 0, `${count} projects on a ${screen}`)
    }
  }
})

test("tiles side by side on the first rows have different colours", () => {
  for (const count of [2, 3, 4, 5, 6]) {
    const sizes = wallLayout(count)
    // The worst case: every project would like the same colour.
    const colours = wallColours(sizes.map(() => "same"), sizes)
    assert.ok(new Set(colours).size >= 2)
    assert.notEqual(colours[0], colours[1])
  }
})

test("the address keeps the filters and drops anything else", () => {
  const filters = readGalleryFilters({ q: "  نخل ", event: "12", department: "x", year: "1200", page: "2", other: "1" })
  assert.deepEqual(filters, { q: "نخل", event: 12, department: undefined, year: undefined, page: 2 })
  assert.equal(galleryHref({ event: 12, page: 1 }), "/projects?event=12")
  assert.equal(galleryHref({}), "/projects")
})
