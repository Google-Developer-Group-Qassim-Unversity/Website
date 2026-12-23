"use client"

import { useUser } from "@clerk/nextjs"
import { InitialAvatar, memberHref, Podium, RankRow, type Ranked } from "@/components/leaderboard"
import { SectionHeader } from "@/components/section-header"
import { useMembers } from "@/hooks/queries/use-members"
import { getTranslation } from "@/lib/i18n"
import { withPlaces } from "@/lib/ranking"
import type { Language } from "@/lib/translations"

/** The podium, the places after it, and the reader's own line when it isn't among them. */
export function LeaderboardSection({ lang }: { lang: Language }) {
  const t = (key: string) => getTranslation(lang, key)
  const { data: members = [] } = useMembers()
  const { user } = useUser()
  const uniId = user?.publicMetadata?.uni_id

  const ranked = withPlaces(members, (member) => member.total_points ?? 0)
    .filter((member) => (member.total_points ?? 0) > 0)
    .map((member) => ({ id: member.member_id, name: member.member_name, points: member.total_points ?? 0, place: member.place, uniId: member.uni_id }))
  const you = uniId ? ranked.find((member) => String(member.uniId) === String(uniId)) : undefined
  // Six lines either way, so the list is as tall as the podium beside it.
  const listed = ranked.slice(3, you && you.place > 3 && ranked.indexOf(you) > 8 ? 8 : 9)
  const tile = (member: Ranked) => <InitialAvatar name={member.name} seed={member.id} />

  return (
    <section className="page">
      <SectionHeader title={t("home.leaders")} link={{ href: "/leaderboard", label: t("home.ranking"), prefetch: false }} />
      {ranked.length === 0 ? (
        <p className="rounded-3xl bg-card px-6 py-10 text-center shadow-card">{t("home.noPoints")}</p>
      ) : (
        <div className="grid overflow-hidden rounded-4xl bg-card shadow-card lg:grid-cols-[1.1fr_1fr]">
          <Podium top={ranked.slice(0, 3)} href={memberHref} className="self-end px-3.5 pt-5 lg:px-7 lg:pt-7" />
          {listed.length > 0 ? (
            <div className="border-line py-2 max-lg:border-t lg:border-s">
              {listed.map((member) => (
                <RankRow key={member.id} item={member} href={memberHref(member)} tile={tile(member)} you={member.id === you?.id} />
              ))}
              {you && you.place > 3 && !listed.includes(you) ? <RankRow item={you} href={memberHref(you)} tile={tile(you)} you /> : null}
            </div>
          ) : null}
        </div>
      )}
    </section>
  )
}
