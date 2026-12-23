"use client"

import Image from "next/image"
import Link from "next/link"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { canOptimizeCoverImage, type Magazine } from "@/lib/magazines"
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
  const pagesKey = rtl ? getArabicPagesWord(magazine.pages) : "magazines.pages"

  return (
    <article className="group relative flex flex-col">
      <div className="overflow-hidden rounded-[22px] bg-surface-2 shadow-card transition-[translate,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:shadow-float">
        <Image
          src={magazine.coverImage}
          alt=""
          width={2550}
          height={3300}
          unoptimized={!canOptimizeCoverImage(magazine.coverImage)}
          className="aspect-[17/22] w-full object-cover"
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
      </div>
      <h2 className="mt-3.5 px-1 text-[17px] leading-6.5 font-extrabold text-balance text-foreground lg:text-lg">
        <Link href={`/magazines/${magazine.slug}`} className="outline-none after:absolute after:inset-0 after:rounded-[22px] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring">
          <bdi>{magazine.title}</bdi>
        </Link>
      </h2>
      <p className="mt-0.5 px-1 text-[15px] leading-6">
        {magazine.pages} {t(pagesKey)}
      </p>
      {magazine.description ? (
        <p className="mt-1 line-clamp-2 px-1 text-[15px] leading-6">
          <bdi>{magazine.description}</bdi>
        </p>
      ) : null}
      {magazine.downloadUrl ? (
        <div className="relative z-10 mt-2.5 px-1">
          <Button asChild variant="secondary" size="sm">
            <a
              href={magazine.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${t("magazines.download")} ${magazine.title}`}
            >
              <Download className="size-3.5" />
              {t("magazines.download")}
            </a>
          </Button>
        </div>
      ) : null}
    </article>
  )
}
