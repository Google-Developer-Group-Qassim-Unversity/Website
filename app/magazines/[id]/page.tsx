import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Download, Loader2 } from "lucide-react"
import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { fetchMagazineById } from "@/lib/api/api"
import { NotFoundError } from "@/lib/api/errors"
import { toMagazine } from "@/lib/magazines"
import { getLanguageFromCookies, getTranslation, isRTL } from "@/lib/server-i18n"

interface MagazineReaderPageProps {
  params: Promise<{
    id: string
  }>
}

async function loadMagazine(id: string) {
  try {
    return toMagazine(await fetchMagazineById(id))
  } catch (error) {
    if (error instanceof NotFoundError) {
      return null
    }
    throw error
  }
}

export async function generateMetadata({ params }: MagazineReaderPageProps): Promise<Metadata> {
  const { id } = await params
  try {
    const magazine = await loadMagazine(id)
    if (!magazine) {
      return { title: "Magazine" }
    }

    return {
      title: magazine.title,
      description: magazine.description || `${magazine.title} - a GDG on Campus technology magazine.`,
      alternates: {
        canonical: `/magazines/${magazine.slug}`,
      },
      openGraph: {
        images: [magazine.coverImage],
      },
    }
  } catch {
    return { title: "Magazine" }
  }
}

export default async function MagazineReaderPage({ params }: MagazineReaderPageProps) {
  const { id } = await params
  const magazine = await loadMagazine(id)

  if (!magazine) {
    notFound()
  }

  const lang = await getLanguageFromCookies()
  const rtl = isRTL(lang)
  const t = (key: string) => getTranslation(lang, key)
  const BackIcon = rtl ? ArrowRight : ArrowLeft

  return (
    <div
      className="relative flex flex-col h-screen bg-slate-900 overflow-hidden"
      dir={rtl ? "rtl" : "ltr"}
    >
      <header className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/95 px-4 py-2.5 text-slate-100">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="text-slate-200 hover:bg-slate-800 hover:text-white shrink-0"
        >
          <Link href="/magazines">
            <BackIcon className="h-4 w-4 me-1.5" />
            <span className="hidden sm:inline">{t("magazines.reader.backToMagazines")}</span>
          </Link>
        </Button>

        <h1 className="min-w-0 flex-1 truncate text-center text-sm sm:text-base font-semibold text-white">
          <bdi>{magazine.title}</bdi>
        </h1>

        <Button
          asChild
          variant="secondary"
          size="sm"
          className="shrink-0"
        >
          <a
            href={magazine.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
          >
            <Download className="h-4 w-4 me-1.5" />
            {t("magazines.download")}
          </a>
        </Button>
      </header>

      <main className="flex-1 relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center -z-10">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 text-slate-400 animate-spin" />
            <p className="text-slate-500 text-sm font-medium">{t("magazines.reader.loading")}</p>
          </div>
        </div>

        <iframe
          src={magazine.pdfUrl}
          className="w-full h-full border-none"
          title={magazine.title}
          allowFullScreen
          allow="clipboard-write"
          loading="eager"
        />
      </main>
    </div>
  )
}
