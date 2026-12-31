"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { CircleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DepartmentTile } from "@/components/club-structure/department-icon"
import { InitialAvatar } from "@/components/leaderboard"
import { NoticeCard } from "@/components/notice-card"
import { PageHeader } from "@/components/page-header"
import { Ribbon } from "@/components/ribbon"
import { SectionHeader } from "@/components/section-header"
import { SemesterSelector } from "@/components/semester-selector"
import type { PublicClubDepartment, PublicClubStructure } from "@/lib/api/types"
import { isBoardDepartment } from "@/lib/club-structure"
import { cn } from "@/lib/utils"
import "@/lib/i18n-client"

function Lead({ name, role, seed }: { name: string; role: string; seed: number }) {
  return (
    <div className="min-w-0 rounded-[20px] p-3.5 text-[15px] leading-6 ring-1 ring-line ring-inset">
      <InitialAvatar name={name} seed={seed} />
      <b className="mt-2 block wrap-break-word text-foreground"><bdi>{name}</bdi></b>
      {role}
    </div>
  )
}

function DepartmentCard({ department, id, name, highlighted }: { department: PublicClubDepartment; id: string; name: string; highlighted: boolean }) {
  const { t } = useTranslation()
  return (
    <article id={id} className={cn("scroll-mt-20 rounded-4xl bg-card p-5 shadow-card outline-3 outline-transparent transition-[outline-color] duration-500", highlighted && "outline-blue")}>
      <h3 className="flex items-center gap-3.5 text-xl leading-7 font-extrabold text-foreground">
        <DepartmentTile department={department} className="size-12 rounded-2xl" />
        {name}
      </h3>
      {department.leader || department.deputy ? (
        <div className="mt-4.5 grid grid-cols-2 gap-2.5">
          {department.leader ? <Lead name={department.leader} role={t("clubStructurePage.deptLeader")} seed={department.id} /> : null}
          {department.deputy ? <Lead name={department.deputy} role={t("clubStructurePage.deptVice")} seed={department.id + 1} /> : null}
        </div>
      ) : null}
      {department.members.length ? (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {department.members.map((member, index) => (
            <li key={`${member}-${index}`} className="rounded-2xl bg-surface-2 px-3 py-1 text-[15px] leading-6"><bdi>{member}</bdi></li>
          ))}
        </ul>
      ) : (
        <p className="mt-4">{t("clubStructurePage.noMembers")}</p>
      )}
    </article>
  )
}

function DepartmentSection({
  id,
  title,
  departments,
  idPrefix,
  highlightedCard,
}: {
  id: string
  title: string
  departments: PublicClubDepartment[]
  /** Links from other pages end in `#<idPrefix>-<position>`. */
  idPrefix: string
  highlightedCard: string | null
}) {
  const { t, i18n } = useTranslation()
  return (
    <section id={id} className="scroll-mt-20">
      <SectionHeader title={title} />
      {departments.length ? (
        // Four in a row of three would leave one alone.
        <div className={cn("grid items-start gap-3 md:grid-cols-2 lg:gap-5", departments.length % 3 !== 1 && "lg:grid-cols-3")}>
          {departments.map((department, index) => {
            const cardId = `${idPrefix}-${index}`
            return (
              <DepartmentCard
                key={department.id}
                department={department}
                id={cardId}
                name={i18n.language === "ar" ? department.ar_name : department.name}
                highlighted={highlightedCard === cardId}
              />
            )
          })}
        </div>
      ) : (
        <p>{t("clubStructurePage.noDepartments")}</p>
      )}
    </section>
  )
}

export function ClubStructureContent({
  data,
  loadFailed = false,
  semester,
  currentSemester,
  availableSemesters,
}: {
  data: Pick<PublicClubStructure, "presidents" | "departments">
  loadFailed?: boolean
  // Hijri codes: the one shown, the one shown by default, and every public one.
  semester: number
  currentSemester: number
  availableSemesters: number[]
}) {
  const { t } = useTranslation()
  const [highlightedCard, setHighlightedCard] = useState<string | null>(null)

  useEffect(() => {
    if (!window.location.hash) return
    const hash = window.location.hash.substring(1)
    let highlightTimer: number | undefined
    const scrollTimer = window.setTimeout(() => {
      const element = document.getElementById(hash)
      if (!element) return
      element.scrollIntoView({ behavior: "smooth", block: "center" })
      setHighlightedCard(hash)
      highlightTimer = window.setTimeout(() => setHighlightedCard(null), 1600)
    }, 100)
    return () => {
      window.clearTimeout(scrollTimer)
      if (highlightTimer !== undefined) window.clearTimeout(highlightTimer)
    }
  }, [])

  const boardMembers = data.departments
    .filter(isBoardDepartment)
    .flatMap((department) => department.members)
  const specialized = data.departments.filter(
    (department) => !isBoardDepartment(department) && department.type === "practical",
  )
  const administrative = data.departments.filter(
    (department) => !isBoardDepartment(department) && department.type === "administrative",
  )

  const picker = availableSemesters.length > 1 && (
    // useSearchParams needs a Suspense boundary on a dynamic page.
    <Suspense>
      <SemesterSelector currentSemester={semester} defaultSemester={currentSemester} availableSemesters={availableSemesters} />
    </Suspense>
  )

  return (
    <>
      <div className="page">
        <PageHeader heading={t("clubStructurePage.title")} subHeading={t("clubStructurePage.subtitle")}>{picker}</PageHeader>
        {semester < currentSemester ? (
          <p className="flex flex-wrap items-center gap-x-3 rounded-3xl bg-yellow-soft px-5 py-3 font-medium text-yellow-ink">
            {t("clubStructurePage.pastSemester")}
            <Link href="/club-structure" className="inline-flex min-h-11 items-center font-bold underline underline-offset-4">{t("clubStructurePage.backToCurrent")}</Link>
          </p>
        ) : null}
        {loadFailed ? (
          <NoticeCard
            icon={CircleAlert}
            title={t("clubStructurePage.loadError")}
            action={<Button variant="secondary" onClick={() => window.location.reload()}>{t("clubStructurePage.tryAgain")}</Button>}
          />
        ) : null}
      </div>

      {loadFailed ? null : (
        <>
          <section className="overflow-hidden pb-6">
            <div className="page relative isolate pt-10 text-center lg:pt-14">
              <Ribbon
                fullBleed
                box={[1700, 300]}
                stroke={32}
                d="M 1780 110 C 1600 60, 1420 40, 1240 110 C 1120 156, 1010 170, 930 110 C 880 72, 820 72, 760 120 C 690 176, 600 210, 500 184 C 400 156, 400 50, 484 54 C 574 60, 550 190, 420 190 C 250 190, 140 70, -80 120"
                className="absolute top-3 left-1/2 -z-10 -ml-[450px] w-[900px] max-w-none lg:-top-6 lg:-ml-[850px] lg:w-[1700px]"
              />
              <h2 className="sr-only">{t("clubStructurePage.presidents")}</h2>
              {data.presidents.length ? (
                <ul className="flex flex-wrap justify-center gap-x-4.5 gap-y-8 lg:gap-x-18">
                  {data.presidents.map((name, index) => (
                    <li key={`${name}-${index}`} className="w-[150px] lg:w-[220px]">
                      <InitialAvatar name={name} seed={index} className="mx-auto size-24 text-[40px] shadow-[0_0_0_8px_var(--background),0_0_0_12px_var(--gold)] lg:size-31 lg:text-[52px]" />
                      <b className="mt-5.5 block text-lg leading-7 font-extrabold wrap-break-word text-foreground lg:text-[22px] lg:leading-8"><bdi>{name}</bdi></b>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mx-auto w-fit rounded-full bg-card px-5 py-2.5 shadow-card">{t("clubStructurePage.noAssignments")}</p>
              )}
              {boardMembers.length ? (
                <>
                  <h2 className="mt-9 text-[17px] leading-7 font-bold text-ink-2">{t("clubStructurePage.boardDirectors")}</h2>
                  <ul className="mt-3 flex flex-wrap justify-center gap-2.5 lg:gap-3">
                    {boardMembers.map((name, index) => (
                      <li key={`${name}-${index}`} className="flex items-center gap-2.5 rounded-full bg-card py-1.5 ps-1.5 pe-5 text-start font-bold text-foreground shadow-card">
                        <InitialAvatar name={name} seed={index + 2} />
                        <bdi>{name}</bdi>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </section>

          <div className="page mt-9 flex flex-col gap-13 lg:mt-16 lg:gap-22">
            <DepartmentSection id="specialized-departments" title={t("clubStructurePage.specializedDepts")} departments={specialized} idPrefix="dept" highlightedCard={highlightedCard} />
            <DepartmentSection id="administrative-departments" title={t("clubStructurePage.administrativeDepts")} departments={administrative} idPrefix="admin-dept" highlightedCard={highlightedCard} />
          </div>
        </>
      )}
    </>
  )
}
