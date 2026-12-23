import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react"
import type { Metadata } from "next"
import { Button } from "@/components/ui/button"
import { getMagazineById } from "@/lib/magazines"
import { getLanguageFromCookies, getTranslation, isRTL } from "@/lib/server-i18n"

interface MagazineReaderPageProps {
    params: Promise<{
        id: string
    }>
}

export async function generateMetadata({ params }: MagazineReaderPageProps): Promise<Metadata> {
  const { id } = await params
  const magazine = getMagazineById(id)
  if (!magazine) {
    return { title: "Magazine" }
  }

  return {
    title: magazine.title,
    description: magazine.description || `${magazine.title} - a GDG on Campus technology magazine.`,
    alternates: {
      canonical: `/magazines/${magazine.id}`,
    },
    openGraph: {
      images: [magazine.coverImage],
    },
  }
}

export default async function MagazineReaderPage({ params }: MagazineReaderPageProps) {
    const { id } = await params
    const magazine = getMagazineById(id)

    if (!magazine) {
        notFound()
    }

    const lang = await getLanguageFromCookies()
    const rtl = isRTL(lang)
    const t = (key: string) => getTranslation(lang, key)

    return (
        <div className="relative flex flex-col h-screen bg-primary overflow-hidden">
            {/* Heyzine Embed */}
            <main className="flex-1 relative bg-primary overflow-hidden">

                {/* Loading Indicator behind iframe */}
                <div className="absolute inset-0 flex items-center justify-center -z-10">
                    <div className="flex flex-col items-center gap-3">
                        <Loader2 className="h-8 w-8 text-ink-3 animate-spin" />
                        <p className="text-ink-3 text-sm font-medium">{t('magazines.reader.loading')}</p>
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

