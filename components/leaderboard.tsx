"use client"

import Link from "next/link"
import { Crown } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { withSemesterHref } from "@/lib/semester-param"
import { cn } from "@/lib/utils"

/** A member or a department with its place. Equal points share a place (`withPlaces`). */
export interface Ranked {
  id: number
  name: string
  points: number
  place: number
}

const AVATAR = ["bg-blue-soft text-blue-ink", "bg-green-soft text-green-ink", "bg-yellow-soft text-yellow-ink", "bg-red-soft text-red-ink"]

/** Members have no photo here, so their first letter stands in, in a colour that stays theirs. */
export function InitialAvatar({ name, seed, className, style }: { name: string; seed: number; className?: string; style?: React.CSSProperties }) {
  const letter = (name.trim()[0] ?? "").replace(/[أإآ]/, "ا").toUpperCase()
  return (
    <span aria-hidden="true" style={style} className={cn("grid size-10 shrink-0 place-items-center rounded-full text-[17px] leading-none font-extrabold", AVATAR[seed % AVATAR.length], className)}>
      {letter}
    </span>
  )
}

const MEDAL: Record<number, string> = { 1: "bg-[var(--gold)] text-pill-ink", 2: "bg-[var(--silver)] text-pill-ink", 3: "bg-[var(--bronze)] text-pill-ink" }

export function PlaceBadge({ place, you }: { place: number; you?: boolean }) {
  return (
    <span className={cn("grid h-[30px] min-w-[30px] shrink-0 place-items-center rounded-full px-1.5 text-sm leading-none font-bold tabular-nums", you ? "bg-blue text-primary-foreground" : (MEDAL[place] ?? "bg-surface-2 text-ink-2"))}>
      {place}
    </span>
  )
}

/** One line of a ranking. The reader's own line is outlined in blue. */
export function RankRow({ item, href, tile, you, id }: { item: Ranked; href: string; tile: React.ReactNode; you?: boolean; id?: string }) {
  const { t } = useTranslation()
  return (
    <Link
      id={id}
      href={href}
      className={cn(
        "flex min-h-16 items-center gap-3 px-4 py-2 transition-colors outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:gap-3.5 lg:px-4.5",
        you ? "m-2 scroll-mt-40 rounded-[18px] bg-blue-soft px-2 inset-ring-[1.5px] inset-ring-blue lg:px-2.5" : "border-b border-line last:border-b-0 hover:bg-surface-2",
      )}
    >
      <PlaceBadge place={item.place} you={you} />
      {tile}
      <span className="min-w-0 text-base leading-[1.35] font-bold text-foreground">
        <bdi className="line-clamp-3 align-page">{item.name}</bdi>
      </span>
      {you ? <span className="shrink-0 text-sm font-bold text-blue-ink">{t("leaderboard.you")}</span> : null}
      <span className="ms-auto flex shrink-0 items-baseline gap-1.5">
        <span className="min-w-[3ch] text-end text-lg font-bold text-foreground tabular-nums" dir="ltr">{item.points}</span>
        <span className="text-sm text-ink-3 max-[380px]:hidden">{t("leaderboard.points")}</span>
      </span>
    </Link>
  )
}

const PODIUM = [
  { index: 1, avatar: "size-16 text-[26px] lg:size-21 lg:text-[34px]", ring: "var(--silver)", block: "h-22 lg:h-32" },
  { index: 0, avatar: "size-21 text-[34px] lg:size-28 lg:text-[46px]", ring: "var(--gold)", block: "h-30 text-5xl lg:h-42 lg:text-[76px]" },
  { index: 2, avatar: "size-16 text-[26px] lg:size-21 lg:text-[34px]", ring: "var(--bronze)", block: "h-16.5 lg:h-24.5" },
] as const

/** The first three, standing on their places: second, first, third, as at a ceremony. `open` stands them on the page, not in a card. */
export function Podium({ top, href, open, className }: { top: Ranked[]; href: (item: Ranked) => string; open?: boolean; className?: string }) {
  const { t } = useTranslation()
  return (
    <ol className={cn("grid grid-cols-[1fr_1.12fr_1fr] items-end gap-2 lg:gap-3.5", className)}>
      {PODIUM.map(({ index, avatar, ring, block }) => {
        const item = top[index]
        if (!item) return <li key={index} />
        return (
          <li key={index} className="relative min-w-0 text-center">
            <Link href={href(item)} className="group flex flex-col items-center rounded-t-3xl outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
              {index === 0 ? <Crown className="mb-1 size-8 fill-[var(--gold)] text-[var(--gold)] lg:size-9" aria-hidden="true" /> : null}
              <InitialAvatar name={item.name} seed={item.id} className={cn("mt-1.5 mb-2 outline-4 outline-offset-4", open && "ring-4 ring-background", avatar)} style={{ outlineColor: ring }} />
              <span className="mt-2 line-clamp-3 min-h-[1.4em] text-[15px] leading-[1.4] font-bold text-foreground group-hover:underline lg:text-lg">
                <bdi>{item.name}</bdi>
              </span>
              <span className="text-sm text-ink-2 lg:text-[15px]">
                <span className="text-lg font-bold text-foreground tabular-nums">{item.points}</span> {t("leaderboard.points")}
              </span>
              <span className={cn("mt-3 block w-full rounded-t-[18px] pt-4 text-4xl leading-none font-bold text-foreground tabular-nums lg:rounded-t-3xl lg:pt-5.5 lg:text-[56px]", open ? "bg-card shadow-card" : "bg-surface-3", block)}>
                {item.place}
              </span>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}

export const memberHref = (item: Ranked, semester?: number) => withSemesterHref(`/members/${item.id}`, semester)
