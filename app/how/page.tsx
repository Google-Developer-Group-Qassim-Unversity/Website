import { Check, Palette, Star, Ticket, Trophy, type LucideIcon } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { Ribbon } from "@/components/ribbon"
import { SectionHeader } from "@/components/section-header"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"
import { cn } from "@/lib/utils"

type Unit = "perDay" | "perShift"

const TONE = {
  green: "bg-green-soft text-green-ink",
  yellow: "bg-yellow-soft text-yellow-ink",
  blue: "bg-blue-soft text-blue-ink",
}

/** Member actions by their number in the texts (`how.memberAction.N`), in the group a member would look for them. */
const MEMBER_GROUPS: { title: string; icon: LucideIcon; tone: keyof typeof TONE; actions: [text: number, points: string, unit?: Unit][] }[] = [
  { title: "how.group.attend", icon: Ticket, tone: "green", actions: [[0, "6"], [1, "4"], [2, "10", "perDay"], [3, "6", "perDay"], [4, "15"], [5, "3"]] },
  { title: "how.group.takePart", icon: Star, tone: "yellow", actions: [[6, "6"], [7, "12"], [8, "18"], [9, "8"], [10, "20"]] },
  { title: "how.group.organize", icon: Palette, tone: "blue", actions: [[11, "5", "perShift"], [12, "6"], [13, "10"], [14, "10"]] },
]

/** Points of each department activity, in the order of the texts (`how.deptType.N`). */
const DEPARTMENT_POINTS: [points: string, unit?: Unit][] = [
  ["15"], ["9"], ["20", "perDay"], ["13", "perDay"], ["50+"], ["7"], ["6"], ["12"], ["10"], ["20"], ["8"], ["15 – 30"], ["10"],
]

const RECOGNITION: { title: string; icon: LucideIcon; tone: keyof typeof TONE; items: string[] }[] = [
  { title: "how.monthly", icon: Star, tone: "yellow", items: ["how.monthly.topMembers", "how.monthly.topDept"] },
  { title: "how.endOfTerm", icon: Trophy, tone: "blue", items: ["how.endOfTerm.top5", "how.endOfTerm.specialized", "how.endOfTerm.administrative"] },
]

function Points({ children, unit }: { children: string; unit?: string }) {
  return (
    <span className="min-w-14 shrink-0 text-center">
      <span dir="ltr" className="block text-2xl leading-8 font-bold whitespace-nowrap text-foreground tabular-nums">{children}</span>
      {unit ? <span className="block text-[13px] leading-5 whitespace-nowrap">{unit}</span> : null}
    </span>
  )
}

export default async function PointsSystemPage() {
  const lang = await getLanguageFromCookies()
  const t = (key: string) => getTranslation(lang, key)
  const unitOf = (unit?: Unit) => unit && t(`how.${unit}`)

  return (
    <div className="overflow-x-clip">
      <div className="page flex flex-col gap-13 lg:gap-22">
        <div className="relative isolate -mb-6 lg:-mb-12">
          <Ribbon
            box={[640, 240]}
            stroke={24}
            d="M 20 206 C 90 214, 170 150, 260 150 C 380 150, 420 220, 480 170 C 536 120, 470 40, 420 80 C 376 118, 460 190, 680 60"
            className="absolute -end-40 -top-2 -z-10 hidden h-auto w-[600px] overflow-visible lg:block rtl:-scale-x-100"
          />
          <div className="lg:max-w-[640px]">
            <PageHeader heading={t("nav.howItWorks")} subHeading={t("how.intro")} />
          </div>
        </div>

        <section>
          <SectionHeader title={t("how.memberPoints")} />
          <div className="grid items-start gap-3 lg:grid-cols-3 lg:gap-5">
            {MEMBER_GROUPS.map(({ title, icon: Icon, tone, actions }) => (
              <section key={title} className="overflow-hidden rounded-4xl bg-card pb-1 shadow-card">
                <h3 className="flex items-center gap-3 px-5 pt-5 pb-3.5 text-xl leading-7 font-extrabold text-foreground">
                  <span className={cn("grid size-10 place-items-center rounded-[14px]", TONE[tone])}><Icon className="size-5" aria-hidden="true" /></span>
                  {t(title)}
                </h3>
                <ul>
                  {actions.map(([text, points, unit]) => (
                    <li key={text} className="flex min-h-16 items-center gap-3.5 border-t border-line py-2.5 ps-5 pe-3">
                      <span className="flex-1 leading-6 font-semibold text-foreground">{t(`how.memberAction.${text}`)}</span>
                      <Points unit={unitOf(unit)}>{points}</Points>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section>
          <SectionHeader title={t("how.deptPoints")} />
          <ul className="grid gap-px overflow-hidden rounded-4xl bg-line shadow-card md:grid-cols-2">
            {DEPARTMENT_POINTS.map(([points, unit], index) => (
              <li key={index} className="flex min-h-20 items-center gap-3.5 bg-card py-3 ps-5 pe-3 md:last:odd:col-span-2 lg:ps-7 lg:pe-5">
                <span className="flex-1">
                  <b className="block leading-6 text-foreground">{t(`how.deptType.${index}`)}</b>
                  <span className="block text-[15px] leading-6">{t(`how.deptDesc.${index}`)}</span>
                </span>
                <Points unit={unitOf(unit)}>{points}</Points>
              </li>
            ))}
          </ul>
          <p className="mt-4">{t("how.note.multipliers")}</p>
        </section>

        <section>
          <SectionHeader title={t("how.recognition")} />
          <div className="grid gap-3 md:grid-cols-2 lg:gap-5">
            {RECOGNITION.map(({ title, icon: Icon, tone, items }) => (
              <section key={title} className="rounded-4xl bg-card p-5 shadow-card lg:p-7">
                <span className={cn("grid size-14 place-items-center rounded-[20px]", TONE[tone])}><Icon className="size-6.5" aria-hidden="true" /></span>
                <h3 className="mt-3.5 mb-2 text-2xl leading-9 font-extrabold text-foreground">{t(title)}</h3>
                <ul className="flex flex-col gap-2 text-[17px] leading-7">
                  {items.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <Check className="mt-1.5 size-4 shrink-0 text-green" strokeWidth={2.8} aria-hidden="true" />
                      {t(item)}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
