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
      book: null,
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

  it("gives an uploaded magazine its pages, so it opens in our own reader", () => {
    const base = "https://pub-f5984f635d2f4f58ac4cef365a6e4ada.r2.dev/magazines/f1"
    const mapped = toMagazine({
      id: "m1",
      slug: "december",
      title: "December",
      description: "",
      pdf_url: `${base}/magazine.pdf`,
      download_url: `${base}/magazine.pdf`,
      cover_image: `${base}/page-001.webp`,
      publish_date: "2026-12-23",
      pages: 2,
      is_hidden: false,
      cover_page: 1,
      file: {
        id: "f1",
        file_name: "december.pdf",
        status: "ready",
        page_count: 2,
        pages_ready: 2,
        page_width: 1600,
        page_height: 2000,
        direction: "rtl",
        pdf_url: `${base}/magazine.pdf`,
        page_images: [`${base}/page-001.webp`, `${base}/page-002.webp`],
        thumbnails: [`${base}/thumb-001.webp`, `${base}/thumb-002.webp`],
      },
      created_at: "2026-12-23T02:23:28",
      updated_at: "2026-12-23T02:23:28",
    })
    assert.deepEqual(mapped.book, {
      pages: [
        { src: `${base}/page-001.webp`, thumbnail: `${base}/thumb-001.webp` },
        { src: `${base}/page-002.webp`, thumbnail: `${base}/thumb-002.webp` },
      ],
      direction: "rtl",
      ratio: 0.8,
    })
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
