"use client"

import { CalendarCheck, CloudOff, Sparkle } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { NoticeCard } from "@/components/notice-card"
import { SectionHeader } from "@/components/section-header"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useMyEvents } from "@/hooks/queries/use-my-events"
import { AttendedEventCard } from "./attended-event-card"
import { ParticipatedRow } from "./participated-event-card"

/** The events you attended with their certificates, then what else you took part in. */
export function EventsFeed() {
  const { data, isError, isFetching, refetch } = useMyEvents()
  const { t } = useTranslation()

  if (isError && !data) {
    return (
      <NoticeCard
        icon={CloudOff}
        title={t("home.eventsFailed")}
        action={<Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>{t("magazines.loadError.retry")}</Button>}
      />
    )
  }

  // An older API sends no bonuses, only the events themselves.
  const bonuses = data?.bonuses ?? []
  const participated = data?.bonuses === undefined ? data?.participated ?? [] : []

  return (
    <div className="flex flex-col gap-13 lg:gap-22">
      <section id="events" className="scroll-mt-28">
        <SectionHeader title={t("profile.attendedTitle")} />
        {!data ? (
          <div className="grid gap-3 md:grid-cols-3 lg:gap-5">
            {[0, 1, 2].map((index) => <Skeleton key={index} className="h-40 rounded-3xl md:h-96" />)}
          </div>
        ) : data.attended.length === 0 ? (
          <NoticeCard as="h3" icon={CalendarCheck} title={t("profile.noAttended")} />
        ) : (
          <div className="grid gap-3 md:grid-cols-3 lg:gap-5">
            {data.attended.map((event) => <AttendedEventCard key={event.id} event={event} />)}
          </div>
        )}
      </section>

      {data ? (
        <section>
          <SectionHeader title={t("profile.participatedTitle")} />
          {bonuses.length + participated.length === 0 ? (
            <NoticeCard as="h3" icon={Sparkle} title={t("profile.noParticipated")} />
          ) : (
            <div className="divide-y divide-line overflow-hidden rounded-4xl bg-card shadow-card">
              {bonuses.map((bonus) => <ParticipatedRow key={bonus.bonus_id} bonus={bonus} />)}
              {participated.map((event) => <ParticipatedRow key={event.id} event={event} />)}
            </div>
          )}
        </section>
      ) : null}
    </div>
  )
}
