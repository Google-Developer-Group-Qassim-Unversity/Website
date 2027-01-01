"use client"

import { Sparkle } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { NoticeCard } from "@/components/notice-card"
import { SectionHeader } from "@/components/section-header"
import { useMyEvents } from "@/hooks/queries/use-my-events"
import { ParticipatedRow } from "./participated-event-card"

/** What else you took part in, beside the events you attended (Certificates, which also says when loading failed). */
export function Participated() {
  const { data } = useMyEvents()
  const { t } = useTranslation()
  if (!data) return null

  // An older API sends no bonuses, only the events themselves.
  const bonuses = data.bonuses ?? []
  const participated = data.bonuses === undefined ? data.participated ?? [] : []

  return (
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
  )
}
