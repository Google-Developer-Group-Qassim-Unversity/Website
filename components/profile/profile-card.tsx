"use client"

import Link from "next/link"
import { useClerk, useUser } from "@clerk/nextjs"
import { CalendarCheck, ChevronRight, IdCard, Lock, LogOut, Star, Trophy, type LucideIcon } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { InitialAvatar, memberHref } from "@/components/leaderboard"
import { RibbonBand } from "@/components/ribbon"
import { Button } from "@/components/ui/button"
import { useCurrentMember } from "@/hooks/queries/use-current-member"
import { useMembers } from "@/hooks/queries/use-members"
import { useMyEvents } from "@/hooks/queries/use-my-events"
import { GRADUATED_LEVEL } from "@/lib/constants"
import { findMember, withPlaces } from "@/lib/ranking"
import { cn } from "@/lib/utils"
import { useAccountPanel } from "./use-account-panel"

const TONE = {
  yellow: "bg-yellow-soft text-yellow-ink",
  blue: "bg-blue-soft text-blue-ink",
  green: "bg-green-soft text-green-ink",
  red: "bg-red-soft text-red-ink",
}

function Tile({ icon: Icon, tone }: { icon: LucideIcon; tone: keyof typeof TONE }) {
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-[14px]", TONE[tone])}>
      <Icon className="size-5" aria-hidden="true" />
    </span>
  )
}

/** Who you are here, how you are doing this semester, and the way to your card, your sign-in and out. */
export function ProfileCard() {
  const { t } = useTranslation()
  const { user } = useUser()
  const { signOut } = useClerk()
  const openAccount = useAccountPanel()
  const { data: member } = useCurrentMember()
  const { data: members } = useMembers()
  const { data: events } = useMyEvents()

  const metadata = user?.publicMetadata
  const name = member?.public_name || (metadata?.fullArabicName as string | undefined) || t("userCard.defaultName")
  const ranked = members && withPlaces(members, (row) => row.total_points ?? 0).map((row) => ({ ...row, name: row.member_name, uniId: row.uni_id }))
  const you = ranked && findMember(ranked, { uniId: (member?.uni_id ?? metadata?.uni_id) as string | undefined, name: metadata?.fullArabicName as string | undefined })
  const level = member?.uni_level
  const study = [
    member?.uni_college,
    level == null ? null : level === GRADUATED_LEVEL ? t("profileForm.level.graduated") : t("profile.level", { level }),
  ].filter(Boolean)

  const stats = [
    { icon: Star, tone: "yellow", value: ranked && (you?.total_points ?? 0), label: t("leaderboard.points"), href: you ? memberHref({ id: you.member_id, name, points: 0, place: 0 }) : "/leaderboard" },
    { icon: Trophy, tone: "blue", value: ranked && (you?.place ?? "-"), label: t("profile.rank"), href: "/leaderboard#you" },
    { icon: CalendarCheck, tone: "green", value: events?.attended.length, label: t("profile.eventsCount"), href: "#events" },
  ] as const
  const row = "flex min-h-18 w-full items-center gap-3.5 px-4 text-start outline-none transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"

  return (
    <div className="flex flex-col gap-3">
      <section className="overflow-hidden rounded-4xl bg-card pb-7 text-center shadow-card">
        <RibbonBand />
        <div className="px-5">
          <div className="relative mx-auto -mt-6 w-fit rounded-full bg-card p-2">
            {user?.hasImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.imageUrl} alt="" className="size-28 rounded-full object-cover" />
            ) : (
              <InitialAvatar name={name} seed={you?.member_id ?? member?.id ?? 0} className="size-28 text-5xl" />
            )}
          </div>
          <h1 className="mt-1 text-[28px] leading-[1.4] font-black text-balance wrap-break-word text-foreground">
            <bdi>{name}</bdi>
          </h1>
          {study.length > 0 ? (
            <p className="flex flex-wrap justify-center gap-x-3">
              {study.map((part) => <bdi key={part}>{part}</bdi>)}
            </p>
          ) : null}
        </div>
      </section>

      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ icon, tone, value, label, href }) => (
          <Link key={href} href={href} className="flex flex-col rounded-3xl bg-card p-3.5 text-sm shadow-card outline-none transition-shadow hover:shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <Tile icon={icon} tone={tone} />
            <span className="mt-2 min-h-9 text-[26px] leading-9 font-bold text-foreground tabular-nums"><bdi dir="ltr">{value}</bdi></span>
            {label}
          </Link>
        ))}
      </div>

      <section className="overflow-hidden rounded-3xl bg-card shadow-card">
        <Link href="/wallet" className={row}>
          <Tile icon={IdCard} tone="red" />
          <span className="flex-1">
            <b className="block text-[15px] leading-6 text-foreground">{t("profile.card")}</b>
            <span className="block text-sm">Apple Wallet, Google Wallet</span>
          </span>
          <ChevronRight className="size-4.5 shrink-0 text-ink-3 rtl:-scale-x-100" aria-hidden="true" />
        </Link>
        <button type="button" onClick={openAccount} className={cn(row, "cursor-pointer border-t border-line")}>
          <Tile icon={Lock} tone="blue" />
          <span className="flex-1">
            <b className="block text-[15px] leading-6 text-foreground">{t("profile.security")}</b>
            <span className="block text-sm">{t("profile.securityHint")}</span>
          </span>
          <ChevronRight className="size-4.5 shrink-0 text-ink-3 rtl:-scale-x-100" aria-hidden="true" />
        </button>
      </section>

      <Button type="button" onClick={() => void signOut({ redirectUrl: "/" })} className="h-12 bg-red-soft text-red-ink hover:bg-red-soft/70">
        <LogOut className="rtl:-scale-x-100" />
        {t("profile.signOut")}
      </Button>
    </div>
  )
}
