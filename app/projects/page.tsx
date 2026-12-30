import type { Metadata } from "next"
import Link from "next/link"
import { ChevronLeft, ChevronRight, CloudOff, Plus, SearchX, Shapes } from "lucide-react"
import { EventPoster } from "@/components/event-poster"
import { NoticeCard } from "@/components/notice-card"
import { ProjectFilters } from "@/components/projects/project-filters"
import { ProjectWall } from "@/components/projects/project-wall"
import { VisitCounter } from "@/components/projects/visit-counter"
import { Button } from "@/components/ui/button"
import { fetchEvents, fetchProjectFilters, fetchProjects } from "@/lib/api/api"
import type { ApiEventItem } from "@/lib/api/types"
import { eventDay } from "@/lib/event-dates"
import { galleryHref, readGalleryFilters, type GalleryFilters } from "@/lib/projects"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"
import type { Language } from "@/lib/translations"

/** With fewer projects than this, everything is in view and there is nothing to filter. */
const ENOUGH_TO_FILTER = 8

interface ProjectsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ searchParams }: ProjectsPageProps): Promise<Metadata> {
  const { q, event } = readGalleryFilters(await searchParams)
  return {
    title: "Projects",
    description: "What GDG Qassim members built in the club's courses and bootcamps.",
    alternates: { canonical: galleryHref({ event }) },
    robots: q ? { index: false } : undefined,
  }
}

export default async function ProjectsPage({ searchParams }: ProjectsPageProps) {
  const filters = readGalleryFilters(await searchParams)
  const lang = await getLanguageFromCookies()
  const t = (key: string) => getTranslation(lang, key)

  const [list, options, events] = await Promise.all([
    fetchProjects({ search: filters.q, event_id: filters.event, department_id: filters.department, year: filters.year, page: filters.page }).catch(() => null),
    fetchProjectFilters().catch(() => null),
    filters.event ? fetchEvents().catch(() => []) : [],
  ])

  const event = events.find((item) => item.id === filters.event && (item.status === "published" || item.status === "cancelled"))
  const filtered = !!(filters.q || filters.event || filters.department || filters.year)
  const total = options?.events.reduce((sum, item) => sum + item.projects, 0) ?? 0

  return (
    <div className="page">
      <VisitCounter />
      <header className="flex flex-col gap-5 pt-3 pb-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:pt-14 lg:pb-9">
        <h1 className="max-w-[14ch] text-balance pb-[.12em] text-[clamp(52px,14.5vw,72px)] leading-[1.1] font-black text-foreground ltr:tracking-tight lg:text-[clamp(72px,9vw,116px)]">{t("projects.heading")}</h1>
        <div className="max-w-[44ch] lg:min-w-90 lg:pb-5">
          <p className="text-[17px] leading-7 lg:text-[19px] lg:leading-8">{t("projects.subHeading")}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Button asChild size="lg" className="bg-blue text-white hover:bg-blue/90 max-sm:px-4 dark:text-pill-ink"><Link href="/events">{t("projects.seeCourses")}</Link></Button>
            <Button asChild size="lg" variant="outline" className="max-sm:px-4"><Link href="/projects/new"><Plus />{t("projects.add")}</Link></Button>
          </div>
        </div>
      </header>

      {options && (total >= ENOUGH_TO_FILTER || (filtered && total > 0)) ? <ProjectFilters options={options} filters={filters} /> : null}
      {event ? <EventStrip event={event} lang={lang} /> : null}

      {!list ? (
        <NoticeCard icon={CloudOff} title={t("projects.loadFailed")} text={t("projects.loadFailedText")} action={<Button asChild variant="outline"><a href={galleryHref(filters)}>{t("projects.retry")}</a></Button>} />
      ) : list.items.length > 0 ? (
        <>
          <ProjectWall projects={list.items} lang={lang} showEvent={!event} priority />
          <Pages filters={filters} page={list.meta.page} pages={list.meta.total_pages} lang={lang} />
        </>
      ) : filtered || (filters.page ?? 1) > 1 ? (
        <NoticeCard icon={SearchX} title={t("projects.noMatchTitle")} text={t("projects.noMatchText")} action={<Button asChild variant="outline"><Link href="/projects">{t("projects.showAll")}</Link></Button>} />
      ) : (
        <NoticeCard icon={Shapes} title={t("projects.emptyTitle")} text={t("projects.emptyText")} action={<Button asChild><Link href="/projects/new">{t("projects.add")}</Link></Button>} />
      )}
    </div>
  )
}

/** The course the wall is filtered to, so someone who likes what came out of it can go to it. */
function EventStrip({ event, lang }: { event: ApiEventItem; lang: Language }) {
  return (
    <div className="mb-4 flex items-center gap-4 rounded-3xl bg-card p-3 pe-4 shadow-card lg:mb-5 lg:pe-6">
      <EventPoster event={event} sizes="72px" className="w-16 rounded-2xl lg:w-18" />
      <div className="min-w-0 flex-1">
        <h2 className="line-clamp-2 text-lg leading-7 font-extrabold text-foreground lg:text-xl"><bdi>{event.name}</bdi></h2>
        <p className="text-[15px]">{eventDay(event, lang, "long")}</p>
      </div>
      <Button asChild className="bg-blue text-white hover:bg-blue/90 dark:text-pill-ink max-lg:h-10 max-lg:px-4">
        <Link href={`/events/${event.id}`}>{getTranslation(lang, "projects.seeEvent")}</Link>
      </Button>
    </div>
  )
}

function Pages({ filters, page, pages, lang }: { filters: GalleryFilters; page: number; pages: number; lang: Language }) {
  if (pages <= 1) return null
  const t = (key: string) => getTranslation(lang, key)
  return (
    <nav aria-label={t("projects.pages")} className="mt-8 flex items-center justify-center gap-4">
      {page > 1 ? <Button asChild variant="outline"><Link href={galleryHref({ ...filters, page: page - 1 })}><ChevronLeft className="rtl:-scale-x-100" />{t("projects.previous")}</Link></Button> : null}
      <span className="font-bold tabular-nums">{t("projects.page").replace("{{page}}", String(page)).replace("{{total}}", String(pages))}</span>
      {page < pages ? <Button asChild variant="outline"><Link href={galleryHref({ ...filters, page: page + 1 })}>{t("projects.next")}<ChevronRight className="rtl:-scale-x-100" /></Link></Button> : null}
    </nav>
  )
}
