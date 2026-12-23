import Image from "next/image"
import Link from "next/link"
import { BookOpen } from "lucide-react"
import { SectionHeader } from "@/components/section-header"
import { Button } from "@/components/ui/button"
import { countAr } from "@/lib/event-dates"
import type { ApiMagazine } from "@/lib/api/types"
import { canOptimizeCoverImage, toMagazine } from "@/lib/magazines"
import { getTranslation } from "@/lib/server-i18n"
import type { Language } from "@/lib/translations"

/** The newest issue, big, and the two before it. */
export function MagazinesSection({ lang, magazines }: { lang: Language; magazines: ApiMagazine[] }) {
  const t = (key: string) => getTranslation(lang, key)
  const [latest, ...older] = magazines.slice(0, 3).map(toMagazine)
  if (!latest) return null

  return (
    <section className="page">
      <SectionHeader title={t("home.magazine")} link={{ href: "/magazines", label: t("home.allIssues") }} />
      <div className="grid gap-5 md:grid-cols-[1.1fr_1fr] lg:grid-cols-[1.25fr_1fr]">
        <div className="grid items-center justify-items-center gap-5 overflow-hidden rounded-4xl bg-yellow-soft px-6 py-7 text-center lg:grid-cols-[auto_minmax(0,1fr)] lg:justify-items-start lg:gap-9 lg:px-10 lg:py-9 lg:text-start dark:bg-card dark:shadow-card">
          <Image src={latest.coverImage} unoptimized={!canOptimizeCoverImage(latest.coverImage)} alt="" width={460} height={651} sizes="230px" className="h-auto w-47.5 rounded-[14px] shadow-float ltr:-rotate-[2.5deg] rtl:rotate-[2.5deg] lg:w-57.5" />
          <div>
            <h3 className="text-2xl leading-[1.4] font-extrabold text-balance text-foreground lg:text-[32px] lg:leading-[1.32]"><bdi>{latest.title}</bdi></h3>
            <p className="mt-1.5 mb-5">{lang === "ar" ? countAr(latest.pages, "صفحات", "صفحة") : t("home.pages").replace("{n}", String(latest.pages))}</p>
            <Button asChild><Link href={`/magazines/${latest.slug}`}><BookOpen />{t("home.readIssue")}</Link></Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3.5 lg:gap-5">
          {older.map((magazine) => (
            <Link key={magazine.id} href={`/magazines/${magazine.slug}`} className="group flex flex-col gap-3 rounded-[14px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              <span className="relative aspect-[600/849] w-full overflow-hidden rounded-[14px] shadow-card md:aspect-auto md:flex-1">
                <Image src={magazine.coverImage} unoptimized={!canOptimizeCoverImage(magazine.coverImage)} alt="" fill sizes="(max-width: 1023px) 50vw, 260px" className="object-cover" />
              </span>
              <b className="text-[17px] leading-6 font-bold text-foreground group-hover:underline"><bdi className="align-page line-clamp-2">{magazine.title}</bdi></b>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
