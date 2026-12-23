import type { Metadata } from "next"
import { HydrationBoundary, dehydrate } from "@tanstack/react-query"
import { PageHeader } from "@/components/page-header"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"
import { getQueryClient } from "@/lib/query-client"
import { eventsQuery, openEventsQuery } from "@/lib/queries"
import { getSemesters } from "@/lib/semesters"
import { EventsContent } from "./events-content"

export const metadata: Metadata = {
  title: "Events",
  description: "Browse upcoming and past GDG Qassim events, workshops, and activities.",
  alternates: {
    canonical: "/events",
  },
}

interface EventsPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const lang = await getLanguageFromCookies()
  const t = (key: string) => getTranslation(lang, key)

  const sp = await searchParams
  const semester = sp.semester ? Number(sp.semester) : null

  const queryClient = getQueryClient()
  const [{ semesters }] = await Promise.all([
    getSemesters(),
    queryClient.prefetchQuery(openEventsQuery()),
    queryClient.prefetchQuery(eventsQuery(semester)),
  ])

  return (
    <div className="page">
      <PageHeader heading={t('events.heading')} />

      <HydrationBoundary state={dehydrate(queryClient)}>
        <EventsContent
          semester={semester}
          availableSemesters={semesters}
          openEventsTitle={t('events.openEvents')}
          pastEventsTitle={t('events.pastEvents')}
          emptyMessage={t('events.empty')}
          noPastEventsMessage={t('events.noPastEvents')}
        />
      </HydrationBoundary>
    </div>
  )
}
