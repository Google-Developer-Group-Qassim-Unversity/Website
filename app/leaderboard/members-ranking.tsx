"use client"

import { useState } from "react"
import { Search, Trophy, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { InitialAvatar, memberHref, Podium, RankRow } from "@/components/leaderboard"
import { NoticeCard } from "@/components/notice-card"
import { Ribbon } from "@/components/ribbon"
import { Input } from "@/components/ui/input"
import { useMembers } from "@/hooks/queries/use-members"
import { findMember, matchesName, withPlaces } from "@/lib/ranking"

const SHOWN = 100

/** The first three on the podium and the rest under it. A search looks through everyone, not only who is shown. */
export function MembersRanking({ tabs, uniId, userName, semester }: { tabs: React.ReactNode; uniId?: string; userName?: string; semester?: number }) {
  const { t } = useTranslation()
  const { data = [] } = useMembers(semester)
  const [query, setQuery] = useState("")

  const members = withPlaces(data, (member) => member.total_points ?? 0).map((member) => ({
    id: member.member_id,
    name: member.member_name,
    points: member.total_points ?? 0,
    place: member.place,
    uniId: member.uni_id,
  }))
  const you = findMember(members, { uniId, name: userName })
  const isSearching = query.trim() !== ""
  const hasPodium = !isSearching && members.length >= 3 && members[2].points > 0
  const listed = isSearching ? members.filter((member) => matchesName(member.name, query)) : members.slice(hasPodium ? 3 : 0, SHOWN)
  const isYouBelow = you && !isSearching && members.indexOf(you) >= SHOWN

  const row = (member: (typeof members)[number]) => (
    <RankRow
      key={member.id}
      id={member.id === you?.id ? "you" : undefined}
      item={member}
      href={memberHref(member, semester)}
      tile={<InitialAvatar name={member.name} seed={member.id} />}
      you={member.id === you?.id}
    />
  )

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row">
        {tabs}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-4 top-1/2 size-[19px] -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <Input
            type="search"
            aria-label={t("leaderboard.search")}
            placeholder={t("leaderboard.search")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-12 ps-11 pe-11 md:h-13 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button type="button" aria-label={t("members.clearSearch")} onClick={() => setQuery("")} className="absolute end-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:text-foreground">
              <X className="size-4.5" />
            </button>
          ) : null}
        </div>
      </div>

      {you && !isSearching && you.place > 8 ? (
        <a href="#you" className="mx-auto mt-4 flex min-h-11 w-fit items-center gap-2 rounded-full bg-blue-soft px-4.5 text-[15px] font-bold text-blue-ink">
          <Trophy className="size-4.5" aria-hidden="true" />
          {t("leaderboard.yourPlace", { place: you.place })}
        </a>
      ) : null}

      {listed.length === 0 && !hasPodium ? (
        <div className="mt-6">
          <NoticeCard icon={isSearching ? Search : Trophy} title={t(isSearching ? "leaderboard.noResults" : "home.noPoints")} />
        </div>
      ) : (
        <div className="relative isolate">
          {hasPodium ? (
            <>
              <Ribbon
                fullBleed
                box={[1700, 300]}
                stroke={32}
                d="M 1780 110 C 1600 60, 1420 40, 1240 110 C 1120 156, 1010 170, 930 110 C 880 72, 820 72, 760 120 C 690 176, 600 210, 500 184 C 400 156, 400 50, 484 54 C 574 60, 550 190, 420 190 C 250 190, 140 70, -80 120"
                className="absolute top-1.5 left-1/2 -z-10 h-auto w-[900px] max-w-none -translate-x-1/2 md:-top-5 md:w-[1700px]"
              />
              <Podium open top={members.slice(0, 3)} href={(member) => memberHref(member, semester)} className="mx-auto max-w-[760px] pt-9 md:px-0 md:pt-14" />
            </>
          ) : null}
          {listed.length > 0 ? (
            <div className={hasPodium ? "relative overflow-hidden rounded-4xl bg-card shadow-card max-md:rounded-t-none" : "mt-6 overflow-hidden rounded-4xl bg-card shadow-card"}>
              {listed.map(row)}
              {isYouBelow ? row(you) : null}
            </div>
          ) : null}
        </div>
      )}

      {listed.length > 0 || hasPodium ? <p className="mt-4 text-center text-[15px] text-balance">{t("leaderboard.ties")}</p> : null}
    </>
  )
}
