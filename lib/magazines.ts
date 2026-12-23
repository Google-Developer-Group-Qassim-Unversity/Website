export interface Magazine {
  id: string
  title: string
  description: string
  pdfUrl: string // External URL to hosted PDF
  coverImage: string
  /** The month the issue is for, YYYY-MM. It can come out later. */
  issue: string
  publishDate: string
  pages: number
}

// Static magazine data - add more magazines as needed
export const magazines: Magazine[] = [
  {
    id: "gdg-volume-1",
    title: "مجلة قوقل لشهر سبتمبر 2025",
    description: "",
    pdfUrl: "https://heyzine.com/flip-book/4717de5304.html", 
    coverImage: "/magazine/picV1.jpg",
    issue: "2025-09",
    publishDate: "2025-10-03",
    pages: 8
  },
  {
    id: "gdg-volume-2",
    title: "مجلة قوقل لشهر أكتوبر 2025",
    description: "",
    pdfUrl: "https://heyzine.com/flip-book/cccf4781db.html", 
    coverImage: "/magazine/picV2.jpg",
    issue: "2025-10",
    publishDate: "2025-11-06",
    pages: 12
  },
  {
    id: "gdg-volume-3",
    title: "مجلة قوقل لشهر مارس 2026",
    description: "",
    pdfUrl: "https://heyzine.com/flip-book/5bc6bcb06a.html", 
    coverImage: "/magazine/picV3.png",
    issue: "2026-03",
    publishDate: "2026-03-24",
    pages: 10
  },
  {
    id: "gdg-volume-6",
    title: "مجلة قوقل لشهر سبتمبر 2026",
    description: "",
    pdfUrl: "https://heyzine.com/flip-book/5bfd5b6f7d.html",
    coverImage: "/magazine/picV6.jpg",
    issue: "2026-09",
    publishDate: "2026-10-10",
    pages: 16
  }
]

// Utility functions for magazine operations
export function getAllMagazines(): Magazine[] {
  return [...magazines].sort((a, b) => new Date(b.publishDate).getTime() - new Date(a.publishDate).getTime())
}

export function getMagazineById(id: string): Magazine | undefined {
  return magazines.find(magazine => magazine.id === id)
}

export function getMagazinesByYear(year: number): Magazine[] {
  return magazines.filter(magazine => new Date(magazine.publishDate).getFullYear() === year)
}

export function getLatestMagazines(count: number = 3): Magazine[] {
  return getAllMagazines().slice(0, count)
}

// Format date for display
export function formatMagazineDate(dateString: string, language: 'en' | 'ar' = 'en'): string {
  const date = new Date(dateString)
  const locale = language === 'ar' ? 'ar-SA' : 'en-US'
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    numberingSystem: 'latn' // Use Latin/Western numerals
  })
}

/** "سبتمبر" or "سبتمبر 2026" */
export function magazineMonth({ issue }: Magazine, language: 'en' | 'ar', withYear = false): string {
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar-u-ca-gregory-nu-latn' : 'en-GB', {
    month: 'long',
    year: withYear ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(new Date(`${issue}-01T00:00:00Z`))
}

// Function to open PDF in new tab/window
export function openMagazinePDF(pdfUrl: string): void {
  window.open(pdfUrl, '_blank', 'noopener,noreferrer')
}