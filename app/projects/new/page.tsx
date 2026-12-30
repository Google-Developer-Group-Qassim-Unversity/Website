import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { auth } from "@clerk/nextjs/server"
import { CalendarClock } from "lucide-react"
import { NoticeCard } from "@/components/notice-card"
import { PageHeader } from "@/components/page-header"
import { NewProjectForm } from "@/components/projects/new-project-form"
import { Button } from "@/components/ui/button"
import { serverApi } from "@/lib/api/server"
import type { ApiProjectEligibility, ApiProjectEvent } from "@/lib/api/types"
import { config } from "@/lib/config"
import { readGalleryFilters } from "@/lib/projects"
import { withRedirectParam } from "@/lib/redirect-config"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"

export const metadata: Metadata = { title: "Add your project", robots: { index: false } }

const REFUSAL = { closed: "closed", not_started: "notStarted", not_registered: "notRegistered" } as const

export default async function NewProjectPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { event: eventId } = readGalleryFilters(await searchParams)
  const { userId } = await auth()
  if (!userId) redirect(withRedirectParam("/sign-in", `${config.thisAppUrl}/projects/new${eventId ? `?event=${eventId}` : ""}`))

  const [events, eligibility, lang] = await Promise.all([
    serverApi.get<ApiProjectEvent[]>("/projects/events"),
    // An event that is gone has no answer. The rest of the page works without one.
    eventId ? serverApi.get<ApiProjectEligibility>(`/projects/events/${eventId}/eligibility`).catch(() => null) : null,
    getLanguageFromCookies(),
  ])
  if (eligibility?.state === "has_project" && eligibility.project_id) redirect(`/projects/${eligibility.project_id}`)

  const t = (key: string) => getTranslation(lang, key)
  const refusal = eligibility && eligibility.state in REFUSAL ? REFUSAL[eligibility.state as keyof typeof REFUSAL] : null

  return (
    <div className="page max-w-2xl">
      <PageHeader heading={t("projects.new.title")} subHeading={events.length > 0 && !refusal ? t("projects.new.text") : undefined} />
      {refusal || events.length === 0 ? (
        <NoticeCard
          icon={CalendarClock}
          title={t(`projects.new.${refusal ?? "none"}Title`)}
          text={t(`projects.new.${refusal ?? "none"}Text`)}
          action={refusal && events.length > 0
            ? <Button asChild variant="outline"><Link href="/projects/new">{t("projects.new.other")}</Link></Button>
            : <Button asChild variant="outline"><Link href="/events">{t("projects.seeCourses")}</Link></Button>}
        />
      ) : (
        <NewProjectForm events={events} eventId={events.some((event) => event.id === eventId) ? eventId : undefined} />
      )}
    </div>
  )
}
