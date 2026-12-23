import { describe, it } from "node:test"
import assert from "node:assert/strict"
import { canOptimizeCoverImage, toMagazine } from "../lib/magazines"

describe("magazines helpers", () => {
  it("maps API MagazineResponse rows into UI Magazine objects preserving slug", () => {
    const mapped = toMagazine({
      id: "0199a100-0000-7000-8000-000000000006",
      slug: "gdg-volume-6",
      title: "مجلة قوقل لشهر سبتمبر 2026",
      description: "",
      pdf_url: "https://heyzine.com/flip-book/5bfd5b6f7d.html",
      download_url: "https://cdnm.heyzine.com/files/uploaded/sample.pdf",
      cover_image: "/magazine/picV6.jpg",
      publish_date: "2026-10-10",
      pages: 16,
      is_hidden: false,
      created_by: null,
      created_at: "2026-12-23T02:23:28",
      updated_at: "2026-12-23T02:23:28",
    })

    assert.deepEqual(mapped, {
      id: "0199a100-0000-7000-8000-000000000006",
      slug: "gdg-volume-6",
      title: "مجلة قوقل لشهر سبتمبر 2026",
      description: "",
      pdfUrl: "https://heyzine.com/flip-book/5bfd5b6f7d.html",
      downloadUrl: "https://cdnm.heyzine.com/files/uploaded/sample.pdf",
      coverImage: "/magazine/picV6.jpg",
      publishDate: "2026-10-10",
      pages: 16,
    })

    const withoutDownload = toMagazine({
      id: "0199a100-0000-7000-8000-000000000007",
      slug: "gdg-volume-7",
      title: "Issue 7",
      description: "",
      pdf_url: "https://heyzine.com/flip-book/other.html",
      download_url: null,
      cover_image: "/magazine/picV6.jpg",
      publish_date: "2026-12-01",
      pages: 12,
      is_hidden: false,
      created_by: null,
      created_at: "2026-12-23T02:23:28",
      updated_at: "2026-12-23T02:23:28",
    })
    assert.equal(withoutDownload.downloadUrl, null)
  })

  it("allows Next image optimization for local paths and configured R2 hosts, and disables it for arbitrary URLs", () => {
    assert.equal(canOptimizeCoverImage("/magazine/picV6.jpg"), true)
    assert.equal(
      canOptimizeCoverImage("https://pub-f5984f635d2f4f58ac4cef365a6e4ada.r2.dev/covers/v7.png"),
      true,
    )
    assert.equal(canOptimizeCoverImage("https://cdn.example.com/cover.png"), false)
    assert.equal(canOptimizeCoverImage("not-a-url"), false)
  })
})
