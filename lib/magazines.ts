import type { ApiMagazine } from "@/lib/api/types"

/** An uploaded magazine's pages, for our own reader. */
export interface MagazineBook {
  pages: { src: string; thumbnail: string }[]
  direction: "rtl" | "ltr"
  /** Page width divided by height. */
  ratio: number
}

export interface Magazine {
  id: string
  slug: string
  title: string
  description: string
  pdfUrl: string
  downloadUrl: string | null
  coverImage: string
  publishDate: string
  pages: number
  /** Null for a magazine that lives on an outside flipbook, shown from `pdfUrl`. */
  book: MagazineBook | null
}

// Keep in sync with `images.remotePatterns` in next.config.mjs.
const OPTIMIZED_IMAGE_HOSTS = new Set([
  "refactor.albrrak773.com",
  "pub-f5984f635d2f4f58ac4cef365a6e4ada.r2.dev",
  "pub-02b17ea2dc194ea9ac917c5e8f1caa7e.r2.dev",
])

function toBook(file: NonNullable<ApiMagazine["file"]>): MagazineBook {
  return {
    pages: file.page_images.map((src, index) => ({ src, thumbnail: file.thumbnails[index] })),
    direction: file.direction,
    ratio: file.page_width / file.page_height,
  }
}

export function toMagazine(item: ApiMagazine): Magazine {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: item.description ?? "",
    pdfUrl: item.pdf_url,
    downloadUrl: item.download_url ?? null,
    coverImage: item.cover_image,
    publishDate: item.publish_date,
    pages: item.pages,
    book: item.file ? toBook(item.file) : null,
  }
}

/**
 * Local public paths and hosts listed in `next.config.mjs` can run through
 * Next.js image optimization. Any other remote URL falls back to `unoptimized`
 * so an admin-entered external cover image never crashes `<Image>`.
 */
export function canOptimizeCoverImage(src: string): boolean {
  if (src.startsWith("/")) return true
  try {
    const url = new URL(src)
    return (
      (url.protocol === "https:" && OPTIMIZED_IMAGE_HOSTS.has(url.hostname)) ||
      (url.protocol === "http:" && url.hostname === "localhost" && url.port === "7001")
    )
  } catch {
    return false
  }
}

export function formatMagazineDate(dateString: string, language: "en" | "ar" = "en"): string {
  const date = new Date(dateString)
  const locale = language === "ar" ? "ar-SA" : "en-US"
  return date.toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
    numberingSystem: "latn",
  })
}
