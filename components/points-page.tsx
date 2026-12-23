import { Suspense } from "react"
import { PageBreadcrumb } from "@/components/page-breadcrumb"
import { PointsHistoryList } from "@/components/points-history-list"
import { RibbonBand } from "@/components/ribbon"
import { SemesterSelector } from "@/components/semester-selector"
import type { ApiPointsEvent, ApiPointsHistoryItem } from "@/lib/api/types"
import { withSemesterHref } from "@/lib/semester-param"
import { getTranslation } from "@/lib/server-i18n"
import type { Language } from "@/lib/translations"

/** What a detail page gets from its route: the language and which semester it shows. */
export interface PointsPageSemester {
  lang: Language
  semester: number
  currentSemester: number
  availableSemesters: number[]
  querySemester?: number
}

interface PointsPageProps extends PointsPageSemester {
  name: string
  kind: string
  tile: React.ReactNode
  points: number
  history: ApiPointsHistoryItem[] | undefined
  events: ApiPointsEvent[]
  emptyText: string
  /** The ranking this one is part of. */
  ranking: { label: string; href: string }
}

/** One member or department: who it is and its points, beside where each point came from. */
export function PointsPage({ name, kind, tile, points, history, events, emptyText, ranking, lang, semester, currentSemester, availableSemesters, querySemester }: PointsPageProps) {
  const t = (key: string) => getTranslation(lang, key)
  return (
    <>
      <PageBreadcrumb
        className="mb-4 lg:mb-6"
        items={[{ label: t("nav.home"), href: "/" }, { label: ranking.label, href: withSemesterHref(ranking.href, querySemester) }, { label: name }]}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-3 md:grid-cols-[300px_minmax(0,1fr)] md:gap-5 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-6">
        <section className="overflow-hidden rounded-4xl bg-card pb-6 text-center shadow-card md:sticky md:top-26">
          <RibbonBand />
          <div className="px-5">
            <div className="relative mx-auto -mt-6 w-fit rounded-full bg-card p-2">{tile}</div>
            <h1 className="mt-1 text-[28px] leading-[1.4] font-black text-balance wrap-break-word text-foreground">
              <bdi>{name}</bdi>
            </h1>
            <p>{kind}</p>
            <p className="mt-3 flex items-baseline justify-center gap-2">
              <span className="text-[44px] leading-none font-black text-foreground tabular-nums" dir="ltr">{points}</span>
              {t("leaderboard.points")}
            </p>
            {availableSemesters.length > 1 ? (
              <div className="mt-5 flex justify-center">
                <Suspense>
                  <SemesterSelector currentSemester={semester} defaultSemester={currentSemester} availableSemesters={availableSemesters} />
                </Suspense>
              </div>
            ) : null}
          </div>
        </section>

        <section className="overflow-hidden rounded-4xl bg-card shadow-card">
          <h2 className="px-5 pt-5 pb-3 text-xl leading-7 font-extrabold text-foreground lg:px-7 lg:pt-6">{t("pointsHistory.title")}</h2>
          <PointsHistoryList history={history} events={events} lang={lang} emptyText={emptyText} />
        </section>
      </div>
    </>
  )
}
