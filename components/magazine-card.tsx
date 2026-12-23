"use client"

import Image from "next/image"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { canOptimizeCoverImage, type Magazine } from "@/lib/magazines"
import { BookOpen, Calendar, Download, FileText } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"

interface MagazineCardProps {
  magazine: Magazine
}

function getArabicPagesWord(count: number): string {
  if (count === 0 || count === 1 || count > 10) return "magazines.pages"
  if (count === 2) return "magazines.pages_two"
  return "magazines.pages_few"
}

export function MagazineCard({ magazine }: MagazineCardProps) {
  const { t, i18n } = useTranslation()
  const rtl = i18n.language === "ar"
  const readerHref = `/magazines/${magazine.slug}`
  const pagesKey = rtl ? getArabicPagesWord(magazine.pages) : "magazines.pages"

  return (
    <Card className="group bg-card border border-line rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300 h-full flex flex-col">
      {/* Magazine Cover */}
      <div className="relative overflow-hidden">
        <div className="relative bg-surface-2">
          <Image
            src={magazine.coverImage}
            alt={`${magazine.title} cover`}
            width={2550}
            height={3300}
            unoptimized={!canOptimizeCoverImage(magazine.coverImage)}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Quick Read Button */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <Button
              asChild
              className="bg-card text-foreground hover:bg-surface-2 font-semibold px-6 cursor-pointer"
            >
              <Link href={readerHref}>
                <BookOpen className="h-4 w-4 me-2" />
                {t("magazines.readPDF")}
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Magazine Info */}
      <CardHeader className="space-y-4 flex-1">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary" className="bg-surface-2 text-ink-2">
            <FileText className="h-3 w-3 me-1" />
            {magazine.pages} {t(pagesKey)}
          </Badge>
          <Badge variant="outline" className="text-xs border-line-strong">
            <Calendar className="h-3 w-3 me-1" />
            {magazine.publishDate}
          </Badge>
        </div>

        <div>
          <CardTitle className="text-lg font-semibold text-foreground line-clamp-2 mb-2">
            <bdi>{magazine.title}</bdi>
          </CardTitle>

          {magazine.description && (
            <CardDescription className="text-ink-2 line-clamp-3 text-sm leading-relaxed">
              <bdi>{magazine.description}</bdi>
            </CardDescription>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="flex-1 border-line-strong cursor-pointer"
          >
            <Link href={readerHref}>
              <BookOpen className="h-3.5 w-3.5 me-1.5" />
              {t("magazines.readPDF")}
            </Link>
          </Button>
          {magazine.downloadUrl ? (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-line-strong cursor-pointer"
            >
              <a
                href={magazine.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("magazines.download")} ${magazine.title}`}
              >
                <Download className="h-3.5 w-3.5 me-1.5" />
                {t("magazines.download")}
              </a>
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
