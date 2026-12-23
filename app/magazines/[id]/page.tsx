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
      className="relative flex flex-col h-screen bg-surface-2 overflow-hidden"
    >
      <header className="flex items-center justify-between gap-3 border-b border-line bg-card px-4 py-2.5">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="shrink-0"
        >
          <Link href="/magazines">
            <BackIcon className="h-4 w-4 me-1.5" />
            <span className="hidden sm:inline">{t("magazines.reader.backToMagazines")}</span>
          </Link>
        </Button>

        <h1 className="min-w-0 flex-1 truncate text-center text-sm sm:text-base font-semibold text-foreground">
          <bdi>{magazine.title}</bdi>
        </h1>

        {magazine.downloadUrl ? (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="shrink-0"
          >
            <a
              href={magazine.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t("magazines.download")} ${magazine.title}`}
            >
              <Download className="h-4 w-4 me-1.5" />
              {t("magazines.download")}
            </a>
          </Button>
        ) : (
          <div className="w-8 sm:w-32 shrink-0" aria-hidden="true" />
        )}
      </header>

      <div className="flex-1 relative bg-surface-2 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center -z-10">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 text-ink-3 animate-spin" />
            <p className="text-ink-2 text-sm font-medium">{t("magazines.reader.loading")}</p>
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
      </div>
    </div>
  )
}
