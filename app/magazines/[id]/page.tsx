import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowRight, Download, Loader2 } from "lucide-react"
import type { Metadata } from "next"
import { MagazineFlipbook } from "@/components/magazine-flipbook"
import { Button } from "@/components/ui/button"
import { fetchMagazineById } from "@/lib/api/api"
import { NotFoundError } from "@/lib/api/errors"
import { toMagazine } from "@/lib/magazines"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"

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
  const t = (key: string) => getTranslation(lang, key)

  return (
    <div className="page flex h-[calc(100dvh-5.5rem)] flex-col pb-4 lg:pt-4 max-lg:h-[calc(100dvh-11.5rem)]">
      <header className="flex items-center gap-2 pb-3">
        <Button asChild variant="ghost" className="-ms-3 max-sm:w-11 max-sm:px-0">
          <Link href="/magazines" aria-label={t("magazines.reader.backToMagazines")}>
            <ArrowRight className="size-5 ltr:-scale-x-100" />
            <span className="max-sm:hidden">{t("magazines.reader.backToMagazines")}</span>
          </Link>
        </Button>
        <h1 className="min-w-0 flex-1 truncate text-lg font-extrabold text-foreground lg:text-xl">
          <bdi>{magazine.title}</bdi>
        </h1>
        {magazine.downloadUrl ? (
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <a
              href={magazine.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t("magazines.download")} ${magazine.title}`}
            >
              <Download className="size-4" />
              <span className="max-sm:hidden">{t("magazines.download")}</span>
            </a>
          </Button>
        ) : null}
      </header>

      {magazine.book ? (
        <MagazineFlipbook title={magazine.title} book={magazine.book} />
      ) : (
        <div className="relative isolate min-h-0 flex-1 overflow-hidden rounded-3xl bg-surface-2 shadow-card">
          <div className="absolute inset-0 -z-10 flex flex-col items-center justify-center gap-3">
            <Loader2 className="size-7 animate-spin text-ink-3" />
            <p>{t("magazines.reader.loading")}</p>
          </div>
          <iframe
            src={magazine.pdfUrl}
            className="size-full border-none"
            title={magazine.title}
            allowFullScreen
            allow="clipboard-write"
            loading="eager"
          />
        </div>
      )}
    </div>
  )
}
