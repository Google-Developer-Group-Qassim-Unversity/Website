import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { MagazineFlipbook } from "@/components/magazine-flipbook"
import { fetchMagazineById } from "@/lib/api/api"
import { NotFoundError } from "@/lib/api/errors"
import { toMagazine } from "@/lib/magazines"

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

  if (!magazine?.book) {
    notFound()
  }

  return <MagazineFlipbook title={magazine.title} book={magazine.book} downloadUrl={magazine.downloadUrl} />
}
