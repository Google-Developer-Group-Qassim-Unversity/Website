import { HydrationBoundary, dehydrate } from "@tanstack/react-query"
import { AccountExpiryNotice } from "@/components/account-expiry-notice"
import { AppSection, DepartmentsSection, EventsSection, HeroSection, LeaderboardSection, MagazinesSection, WalletSection } from "@/components/home-sections"
import { isUpcomingOrLivePublicEvent } from "@/lib/event-utils"
import { membersQuery, eventsQuery, openEventsQuery, magazinesQuery } from "@/lib/queries"
import { getQueryClient } from "@/lib/query-client"
import { getLanguageFromCookies } from "@/lib/server-i18n"

export default async function Home() {
  const lang = await getLanguageFromCookies()
  const queryClient = getQueryClient()

  // One prefetch pass for every section on the page: each resource is fetched
  // once and every section renders from the same cache.
  await Promise.all([
    queryClient.prefetchQuery(membersQuery()),
    queryClient.prefetchQuery(eventsQuery()),
    queryClient.prefetchQuery(openEventsQuery()),
    queryClient.prefetchQuery(magazinesQuery()),
  ])
  const hasEvents = (queryClient.getQueryData(openEventsQuery().queryKey) ?? []).some((event) => isUpcomingOrLivePublicEvent(event))
  const magazines = queryClient.getQueryData(magazinesQuery().queryKey) ?? []

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="relative isolate flex flex-col gap-13 overflow-x-clip lg:gap-22">
        <HeroSection lang={lang} hasEvents={hasEvents} />
        <AccountExpiryNotice />
        <EventsSection lang={lang} />
        <LeaderboardSection lang={lang} />
        <div className="page grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <AppSection lang={lang} />
          <WalletSection />
        </div>
        <MagazinesSection lang={lang} magazines={magazines} />
        <DepartmentsSection lang={lang} />
      </div>
    </HydrationBoundary>
  )
}
