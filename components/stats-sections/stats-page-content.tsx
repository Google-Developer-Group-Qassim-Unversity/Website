"use client"

import { useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { InitialAvatar, PlaceBadge } from "@/components/leaderboard"
import { PageHeader } from "@/components/page-header"
import { Ribbon } from "@/components/ribbon"
import { SectionHeader } from "@/components/section-header"
import { Activity, Bot, CalendarDays, Gamepad2, Lightbulb, Shield, Ticket, Trophy, Users, type LucideIcon } from "lucide-react"
import { withPlaces } from "@/lib/ranking"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

// ============================================================
// HARDCODED DATA (real events = events with composite/department actions)
// ============================================================

const OVERVIEW = {
  totalRealEvents: 147,
  totalEvents: 240,
  totalAttendanceForRealEvents: 5256,
  totalUniqueMembers: 3095,
  avgPerEvent: 35.8,
}

// Action name categories with friendly labels
interface ActionBreakdown {
  name: string
  nameAr: string
  count: number
}

const ACTION_BREAKDOWN: ActionBreakdown[] = [
  { name: "Online Course", nameAr: "دورة أونلاين", count: 25 },
  { name: "Educational Content", nameAr: "محتوى تعليمي", count: 23 },
  { name: "Tech Meetup / Monthly Session", nameAr: "لقاء / جلسة شهرية", count: 22 },
  { name: "Bootcamp (On-site)", nameAr: "معسكر حضوري", count: 16 },
  { name: "On-site Course", nameAr: "دورة حضورية", count: 16 },
  { name: "Telegram Competition", nameAr: "مسابقة تيليجرام", count: 15 },
  { name: "Internal Competition", nameAr: "مسابقة داخلية", count: 10 },
  { name: "Online Bootcamp", nameAr: "معسكر أونلاين", count: 6 },
  { name: "Twitter Space", nameAr: "مساحة تويتر", count: 5 },
  { name: "External Competition", nameAr: "مسابقة خارجية", count: 2 },
  { name: "Introductory Event / Booth", nameAr: "فعالية تعريفية", count: 2 },
  { name: "Host a Tournament", nameAr: "تنظيم بطولة", count: 2 },
  { name: "Massive Event (300+)", nameAr: "حدث ضخم", count: 1 },
  { name: "Published Project", nameAr: "نشر مشروع", count: 1 },
]

const SEMESTERS: Record<string, {
  realEvents: number
  totalEvents: number
  attendance: number
  uniqueMembers: number
  avgPerEvent: number
}> = {
  "471": {
    realEvents: 64,
    totalEvents: 121,
    attendance: 3291,
    uniqueMembers: 1109,
    avgPerEvent: 51.4,
  },
  "472": {
    realEvents: 83,
    totalEvents: 119,
    attendance: 1965,
    uniqueMembers: 735,
    avgPerEvent: 23.7,
  },
}

const TONE = {
  blue: "bg-blue-soft text-blue-ink",
  green: "bg-green-soft text-green-ink",
  yellow: "bg-yellow-soft text-yellow-ink",
  red: "bg-red-soft text-red-ink",
}

interface DeptData {
  id: number
  name: string
  nameAr: string
  icon: LucideIcon
  tone: keyof typeof TONE
  semesters: Record<string, {
    realEvents: number
    totalEvents: number
    attendance: number
    actions: { name: string; nameAr: string; count: number }[]
  }>
}

const DEPARTMENTS: DeptData[] = [
  {
    id: 6, name: "Robotics", nameAr: "الروبوتات", icon: Bot, tone: "yellow",
    semesters: {
      "471": { realEvents: 9, totalEvents: 12, attendance: 399, actions: [
        { name: "Bootcamp (On-site)", nameAr: "معسكر حضوري", count: 3 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 2 },
        { name: "Internal Competition", nameAr: "مسابقة داخلية", count: 1 },
        { name: "On-site Course", nameAr: "دورة حضورية", count: 1 },
        { name: "Online Course", nameAr: "دورة أونلاين", count: 1 },
        { name: "Educational Content", nameAr: "محتوى تعليمي", count: 1 },
      ]},
      "472": { realEvents: 34, totalEvents: 52, attendance: 811, actions: [
        { name: "Online Course", nameAr: "دورة أونلاين", count: 6 },
        { name: "Educational Content", nameAr: "محتوى تعليمي", count: 6 },
        { name: "Telegram Competition", nameAr: "مسابقة تيليجرام", count: 4 },
        { name: "Bootcamp (On-site)", nameAr: "معسكر حضوري", count: 3 },
        { name: "Twitter Space", nameAr: "مساحة تويتر", count: 3 },
        { name: "Online Bootcamp", nameAr: "معسكر أونلاين", count: 2 },
        { name: "External Competition", nameAr: "مسابقة خارجية", count: 2 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 1 },
        { name: "Internal Competition", nameAr: "مسابقة داخلية", count: 1 },
        { name: "On-site Course", nameAr: "دورة حضورية", count: 1 },
        { name: "Published Project", nameAr: "نشر مشروع", count: 1 },
      ]},
    },
  },
  {
    id: 7, name: "Cybersecurity", nameAr: "الأمن السيبراني", icon: Shield, tone: "red",
    semesters: {
      "471": { realEvents: 14, totalEvents: 18, attendance: 558, actions: [
        { name: "Internal Competition", nameAr: "مسابقة داخلية", count: 3 },
        { name: "On-site Course", nameAr: "دورة حضورية", count: 3 },
        { name: "Bootcamp (On-site)", nameAr: "معسكر حضوري", count: 2 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 2 },
        { name: "Educational Content", nameAr: "محتوى تعليمي", count: 2 },
        { name: "Online Bootcamp", nameAr: "معسكر أونلاين", count: 1 },
        { name: "Online Course", nameAr: "دورة أونلاين", count: 1 },
      ]},
      "472": { realEvents: 8, totalEvents: 10, attendance: 334, actions: [
        { name: "Online Course", nameAr: "دورة أونلاين", count: 3 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 2 },
        { name: "Educational Content", nameAr: "محتوى تعليمي", count: 2 },
        { name: "Introductory Event / Booth", nameAr: "فعالية تعريفية", count: 1 },
      ]},
    },
  },
  {
    id: 8, name: "AI & Data", nameAr: "الذكاء الاصطناعي", icon: Lightbulb, tone: "red",
    semesters: {
      "471": { realEvents: 25, totalEvents: 31, attendance: 1509, actions: [
        { name: "Bootcamp (On-site)", nameAr: "معسكر حضوري", count: 5 },
        { name: "On-site Course", nameAr: "دورة حضورية", count: 4 },
        { name: "Online Course", nameAr: "دورة أونلاين", count: 4 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 3 },
        { name: "Educational Content", nameAr: "محتوى تعليمي", count: 3 },
        { name: "Online Bootcamp", nameAr: "معسكر أونلاين", count: 1 },
        { name: "Internal Competition", nameAr: "مسابقة داخلية", count: 1 },
        { name: "Telegram Competition", nameAr: "مسابقة تيليجرام", count: 1 },
      ]},
      "472": { realEvents: 25, totalEvents: 38, attendance: 599, actions: [
        { name: "Educational Content", nameAr: "محتوى تعليمي", count: 5 },
        { name: "Online Course", nameAr: "دورة أونلاين", count: 4 },
        { name: "Telegram Competition", nameAr: "مسابقة تيليجرام", count: 4 },
        { name: "Bootcamp (On-site)", nameAr: "معسكر حضوري", count: 2 },
        { name: "Online Bootcamp", nameAr: "معسكر أونلاين", count: 2 },
        { name: "Twitter Space", nameAr: "مساحة تويتر", count: 2 },
        { name: "Internal Competition", nameAr: "مسابقة داخلية", count: 2 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 1 },
        { name: "On-site Course", nameAr: "دورة حضورية", count: 1 },
        { name: "External Competition", nameAr: "مسابقة خارجية", count: 1 },
      ]},
    },
  },
  {
    id: 9, name: "Business", nameAr: "ريادة الأعمال", icon: Trophy, tone: "blue",
    semesters: {
      "471": { realEvents: 17, totalEvents: 22, attendance: 334, actions: [
        { name: "Telegram Competition", nameAr: "مسابقة تيليجرام", count: 5 },
        { name: "Educational Content", nameAr: "محتوى تعليمي", count: 4 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 3 },
        { name: "Online Course", nameAr: "دورة أونلاين", count: 3 },
        { name: "Internal Competition", nameAr: "مسابقة داخلية", count: 1 },
        { name: "On-site Course", nameAr: "دورة حضورية", count: 1 },
      ]},
      "472": { realEvents: 10, totalEvents: 17, attendance: 200, actions: [
        { name: "Online Course", nameAr: "دورة أونلاين", count: 3 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 2 },
        { name: "On-site Course", nameAr: "دورة حضورية", count: 2 },
        { name: "Bootcamp (On-site)", nameAr: "معسكر حضوري", count: 1 },
        { name: "Introductory Event / Booth", nameAr: "فعالية تعريفية", count: 1 },
        { name: "Telegram Competition", nameAr: "مسابقة تيليجرام", count: 1 },
      ]},
    },
  },
  {
    id: 10, name: "Esports", nameAr: "الرياضات الإلكترونية", icon: Gamepad2, tone: "green",
    semesters: {
      "471": { realEvents: 0, totalEvents: 0, attendance: 0, actions: [] },
      "472": { realEvents: 5, totalEvents: 9, attendance: 8, actions: [
        { name: "Host a Tournament", nameAr: "تنظيم بطولة", count: 2 },
        { name: "Massive Event (300+)", nameAr: "حدث ضخم", count: 1 },
        { name: "Tech Meetup", nameAr: "لقاء / جلسة شهرية", count: 1 },
        { name: "Internal Competition", nameAr: "مسابقة داخلية", count: 1 },
      ]},
    },
  },
]

const TOP_MEMBERS_ALL = [
  { name: "جوري صالح الفضل", attendance: 61 },
  { name: "Mira Fahad Alfuraih", attendance: 43 },
  { name: "رند صالح الثنيان", attendance: 43 },
  { name: "أروى فهد علي المرزوق", attendance: 43 },
  { name: "حنين هيثم القصير", attendance: 42 },
]

const TOP_MEMBERS_472 = [
  { name: "وجدان فالح حمود الحربي", attendance: 21 },
  { name: "يزيد بن حمود لطف", attendance: 20 },
  { name: "رغد تراحيب بعاج الروقي", attendance: 18 },
  { name: "حنين هيثم القصير", attendance: 18 },
  { name: "ريماس حمود المطير", attendance: 17 },
]

function Tile({ icon: Icon, tone }: { icon: LucideIcon; tone: keyof typeof TONE }) {
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center rounded-[14px]", TONE[tone])}>
      <Icon className="size-5.5" aria-hidden="true" />
    </span>
  )
}

function TopMembers({ title, members }: { title: string; members: { name: string; attendance: number }[] }) {
  const { t } = useTranslation()
  return (
    <section className="overflow-hidden rounded-4xl bg-card pb-2 shadow-card">
      <h3 className="px-5 pt-5 pb-3 text-xl leading-7 font-extrabold text-foreground lg:px-6">{title}</h3>
      <ol>
        {withPlaces(members, (member) => member.attendance).map((member, index) => (
          <li key={member.name} className="flex min-h-16 items-center gap-3 border-t border-line px-5 py-2.5 lg:px-6">
            <PlaceBadge place={member.place} />
            <InitialAvatar name={member.name} seed={index} />
            <b className="min-w-0 flex-1 leading-6 wrap-break-word text-foreground"><bdi>{member.name}</bdi></b>
            <span className="flex items-baseline gap-1.5 text-sm">
              <span className="text-lg font-bold text-foreground tabular-nums">{member.attendance}</span>
              {t("stats.attended")}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** A look back at two semesters that have ended, so its numbers are written here and never change. */
export function StatsPageContent({ lang }: { lang: Language }) {
  const { t } = useTranslation()
  const [semester, setSemester] = useState<"471" | "472">("472")
  const name = (item: { name: string; nameAr: string }) => (lang === "ar" ? item.nameAr : item.name)
  const number = (value: number) => value.toLocaleString("en-US")

  const totals = [
    { icon: CalendarDays, tone: "blue", value: OVERVIEW.totalRealEvents, label: t("stats.overview.totalEvents") },
    { icon: Ticket, tone: "green", value: OVERVIEW.totalAttendanceForRealEvents, label: t("stats.overview.attendanceEntries") },
    { icon: Users, tone: "yellow", value: OVERVIEW.totalUniqueMembers, label: t("stats.overview.totalMembers") },
    { icon: Activity, tone: "red", value: OVERVIEW.avgPerEvent, label: t("stats.semester.avgPerEvent") },
  ] as const
  const comparison = [
    ["stats.semester.events", "realEvents"],
    ["stats.semester.attendance", "attendance"],
    ["stats.semester.members", "uniqueMembers"],
    ["stats.semester.avgPerEvent", "avgPerEvent"],
  ] as const

  return (
    <div className="page flex flex-col gap-13 lg:gap-22">
      <div>
        <PageHeader heading={t("stats.title")} subHeading={t("stats.subtitle")} />
        <dl className="relative isolate grid grid-cols-2 gap-y-7 overflow-hidden rounded-4xl bg-card px-1.5 pt-24 pb-6 shadow-card lg:grid-cols-4 lg:px-2 lg:pt-38 lg:pb-9">
          <Ribbon
            box={[1200, 190]}
            stroke={26}
            d="M 1240 60 C 1080 150, 940 20, 760 60 C 620 92, 520 10, 440 50 C 372 86, 400 160, 466 146 C 530 130, 500 44, 400 50 C 260 60, 180 150, -40 110"
            className="absolute top-0 left-1/2 -z-10 h-auto w-full min-w-[620px] -translate-x-1/2"
          />
          {totals.map(({ icon, tone, value, label }, index) => (
            <div key={label} className={cn("flex flex-col border-line px-4 lg:px-6", index % 2 === 1 && "border-s", index === 2 && "lg:border-s")}>
              <Tile icon={icon} tone={tone} />
              <dd className="mt-3 text-[40px] leading-[1.15] font-black text-foreground tabular-nums lg:text-[60px]" dir="ltr"><span className="block rtl:text-right">{number(value)}</span></dd>
              <dt className="order-last text-[15px] lg:text-base">{label}</dt>
            </div>
          ))}
        </dl>
      </div>

      <section>
        <SectionHeader title={t("stats.types.title")} />
        <ul className="grid gap-x-12 gap-y-4 rounded-4xl bg-card px-4.5 py-5 shadow-card md:grid-flow-col md:grid-cols-2 md:grid-rows-7 md:px-7.5 md:py-6.5">
          {ACTION_BREAKDOWN.map((item) => (
            <li key={item.name}>
              <span className="flex items-baseline justify-between gap-3 font-bold text-foreground">
                {name(item)}
                <span className="tabular-nums">{item.count}</span>
              </span>
              <span className="mt-1.5 block h-2.5 overflow-hidden rounded-full bg-surface-3">
                <span className="block h-full min-w-2.5 rounded-full bg-blue" style={{ width: `${(item.count / ACTION_BREAKDOWN[0].count) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionHeader title={t("stats.semester.comparison")} />
        <div className="overflow-hidden rounded-4xl bg-card shadow-card">
          <table className="w-full text-start">
            <thead>
              <tr className="text-foreground lg:text-lg">
                <td />
                {(["471", "472"] as const).map((sem) => <th key={sem} scope="col" className="px-3.5 pt-5 pb-3 text-start font-extrabold whitespace-nowrap max-lg:text-[15px] lg:px-7">{t(`stats.sem${sem}`)}</th>)}
              </tr>
            </thead>
            <tbody>
              {comparison.map(([label, key]) => (
                <tr key={key} className="border-t border-line">
                  <th scope="row" className="px-4.5 py-4 text-start font-medium lg:px-7">{t(label)}</th>
                  {(["471", "472"] as const).map((sem) => (
                    <td key={sem} className="px-3.5 py-4 text-[22px] leading-8 font-bold text-foreground tabular-nums lg:px-7 lg:text-3xl">{number(SEMESTERS[sem][key])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <SectionHeader title={t("stats.department.title")}>
          <div role="group" aria-label={t("stats.semester.comparison")} className="grid h-12 grid-cols-2 gap-1 rounded-[18px] bg-surface-3 p-1 dark:bg-surface-2">
            {(["472", "471"] as const).map((sem) => (
              <button
                key={sem}
                type="button"
                aria-pressed={semester === sem}
                onClick={() => setSemester(sem)}
                className={cn(
                  "cursor-pointer rounded-[14px] px-4 text-[15px] font-bold outline-none transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                  semester === sem ? "bg-card text-foreground shadow-card dark:bg-surface-3" : "text-ink-2 hover:text-foreground",
                )}
              >
                {t(`stats.sem${sem}`)}
              </button>
            ))}
          </div>
        </SectionHeader>
        <div className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {DEPARTMENTS.map((department) => {
            const { realEvents, attendance, actions } = department.semesters[semester]
            return (
              <article key={department.id} className="rounded-4xl bg-card p-5 shadow-card">
                <h3 className="flex items-center gap-3 text-lg leading-7 font-extrabold text-foreground">
                  <Tile icon={department.icon} tone={department.tone} />
                  {name(department)}
                </h3>
                {realEvents === 0 ? (
                  <p className="mt-4">{t("stats.department.none")}</p>
                ) : (
                  <>
                    <p className="mt-4 mb-4.5 flex gap-7">
                      {[[realEvents, "stats.semester.events"], [attendance, "stats.semester.attendance"]].map(([value, label]) => (
                        <span key={label}>
                          <span className="block text-[32px] leading-10 font-bold text-foreground tabular-nums">{number(Number(value))}</span>
                          {t(String(label))}
                        </span>
                      ))}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {actions.map((action) => (
                        <li key={action.name} className="flex h-7 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-sm">
                          {name(action)}
                          <b className="font-bold text-foreground tabular-nums">{action.count}</b>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </article>
            )
          })}
        </div>
      </section>

      <section>
        <SectionHeader title={t("stats.highlights.topMembers")} />
        <div className="grid items-start gap-3 lg:grid-cols-2 lg:gap-5">
          <TopMembers title={t("stats.allSemesters")} members={TOP_MEMBERS_ALL} />
          <TopMembers title={t("stats.sem472")} members={TOP_MEMBERS_472} />
        </div>
      </section>
    </div>
  )
}
