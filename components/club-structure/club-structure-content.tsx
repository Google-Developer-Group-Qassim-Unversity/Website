"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import { Cog, Crown, Lightbulb, Sparkles, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DepartmentIcon } from "@/components/club-structure/department-icon"
import { SemesterSelector } from "@/components/semester-selector"
import type { PublicClubDepartment, PublicClubStructure } from "@/lib/api/types"
import { getPublicDepartmentColor, getPublicDepartmentIcon, isBoardDepartment } from "@/lib/club-structure"
import "@/lib/i18n-client"

function PeopleList({
  people,
  emptyText,
  prominent = false,
}: {
  people: string[]
  emptyText: string
  prominent?: boolean
}) {
  if (!people.length) return <p className="py-2 text-center text-sm text-ink-3">{emptyText}</p>

  return people.map((person, index) => (
    <div key={`${person}-${index}`} className="rounded-lg border border-line bg-surface-2 px-4 py-2">
      <p
        className={`text-center ${prominent ? "text-lg font-bold text-foreground" : "text-sm font-medium text-ink-2"}`}
      >
        {person}
      </p>
    </div>
  ))
}

function DepartmentCard({
  department,
  cardId,
  highlighted,
  title,
  emptyText,
  leaderLabel,
  deputyLabel,
  membersLabel,
}: {
  department: PublicClubDepartment
  cardId: string
  highlighted: boolean
  title: string
  emptyText: string
  leaderLabel: string
  deputyLabel: string
  membersLabel: string
}) {
  return (
    <Card id={cardId} className="scroll-mt-20 rounded-lg border border-line bg-card shadow-sm transition-shadow hover:shadow-md">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3 text-lg font-bold text-foreground">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${highlighted ? "animate-[scale_0.6s_ease-in-out]" : ""}`}
            style={{ backgroundColor: getPublicDepartmentColor(department) }}
          >
            <DepartmentIcon icon={getPublicDepartmentIcon(department)} />
          </div>
          {title}
        </CardTitle>
        {(department.leader || department.deputy) && (
          <div className="mt-3 space-y-2">
            {department.leader && (
              <div className="rounded-lg border border-line bg-surface-2 px-4 py-3">
                <p className="text-center text-sm font-medium text-ink-2">{leaderLabel}</p>
                <p className="mt-1 text-center text-lg font-bold text-foreground">{department.leader}</p>
              </div>
            )}
            {department.deputy && (
              <div className="rounded-lg border border-line bg-surface-2 px-4 py-3">
                <p className="text-center text-sm font-medium text-ink-2">{deputyLabel}</p>
                <p className="mt-1 text-center text-lg font-bold text-foreground">{department.deputy}</p>
              </div>
            )}
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-2 pb-6">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink-2">
          <Users className="h-4 w-4" />
          {membersLabel}
        </p>
        <PeopleList people={department.members} emptyText={emptyText} />
      </CardContent>
    </Card>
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
  const { t, i18n } = useTranslation()
  const rtl = i18n.language === "ar"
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
      highlightTimer = window.setTimeout(() => setHighlightedCard(null), 600)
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
  const departmentName = (department: PublicClubDepartment) => (rtl ? department.ar_name : department.name)

  return (
    <div className={`min-h-screen ${rtl ? "rtl" : "ltr"}`}>
      <div className="container mx-auto max-w-6xl px-4 py-8">
        <div className="mb-12 text-center">
          <div className="mb-6 flex flex-col items-center justify-center gap-4 md:flex-row">
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-blue">
              <Users className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="text-3xl font-bold text-foreground md:text-4xl">{t("clubStructurePage.title")}</h1>
          </div>
          <p className="mx-auto max-w-2xl text-lg text-ink-2">{t("clubStructurePage.subtitle")}</p>
          {availableSemesters.length > 1 && (
            <div className="mt-6 flex justify-center">
              {/* useSearchParams needs a Suspense boundary on a dynamic page. */}
              <Suspense>
                <SemesterSelector
                  currentSemester={semester}
                  defaultSemester={currentSemester}
                  availableSemesters={availableSemesters}
                />
              </Suspense>
            </div>
          )}
        </div>

        {semester < currentSemester && (
          <div className="mb-8 flex flex-col items-center gap-2 rounded-lg border border-yellow/30 bg-yellow-soft p-4 text-center sm:flex-row sm:justify-center">
            <p className="text-sm font-medium text-yellow-ink">{t("clubStructurePage.pastSemester")}</p>
            <Link href="/club-structure" className="text-sm font-semibold text-yellow-ink underline underline-offset-4">
              {t("clubStructurePage.backToCurrent")}
            </Link>
          </div>
        )}

        {loadFailed && (
          <div className="mb-8 rounded-lg border border-red/30 bg-red-soft p-5 text-center">
            <p className="text-sm font-medium text-red-ink">{t("clubStructurePage.loadError")}</p>
            <Button className="mt-3" variant="outline" onClick={() => window.location.reload()}>
              {t("clubStructurePage.tryAgain")}
            </Button>
          </div>
        )}

        <div className="mt-12 space-y-12">
          <div className="rounded-lg border border-line bg-card p-8">
            <div className="mb-8 text-center">
              <h2 className="inline-flex items-center gap-3 text-2xl font-bold text-foreground">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue">
                  <Crown className="h-5 w-5 text-primary-foreground" />
                </span>
                {t("clubStructurePage.leadership")}
              </h2>
            </div>
            <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
              <Card className="rounded-lg border border-line bg-card shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center justify-center gap-3 text-lg font-bold text-foreground">
                    <Crown className="h-5 w-5 text-blue-ink" />
                    {t("clubStructurePage.presidents")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pb-6">
                  <PeopleList
                    people={data.presidents}
                    emptyText={t("clubStructurePage.noAssignments")}
                    prominent
                  />
                </CardContent>
              </Card>
              <Card className="rounded-lg border border-line bg-card shadow-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center justify-center gap-3 text-lg font-bold text-foreground">
                    <span className="flex h-8 w-8 items-center justify-center">
                      <Sparkles className="h-4 w-4 text-blue" />
                    </span>
                    {t("clubStructurePage.boardDirectors")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pb-6">
                  <PeopleList people={boardMembers} emptyText={t("clubStructurePage.noAssignments")} prominent />
                </CardContent>
              </Card>
            </div>
          </div>

          <DepartmentSection
            id="specialized-departments"
            icon={<Lightbulb className="h-5 w-5 text-primary-foreground" />}
            iconColor="bg-blue"
            title={t("clubStructurePage.specializedDepts")}
            description={t("clubStructurePage.specializedDesc")}
            departments={specialized}
            idPrefix="dept"
            highlightedCard={highlightedCard}
            departmentName={departmentName}
            t={t}
          />
          <DepartmentSection
            id="administrative-departments"
            icon={<Cog className="h-5 w-5 text-primary-foreground" />}
            iconColor="bg-green"
            title={t("clubStructurePage.administrativeDepts")}
            description={t("clubStructurePage.administrativeDesc")}
            departments={administrative}
            idPrefix="admin-dept"
            highlightedCard={highlightedCard}
            departmentName={departmentName}
            t={t}
          />
        </div>
      </div>
    </div>
  )
}

function DepartmentSection({
  id,
  icon,
  iconColor,
  title,
  description,
  departments,
  idPrefix,
  highlightedCard,
  departmentName,
  t,
}: {
  id: string
  icon: React.ReactNode
  iconColor: string
  title: string
  description: string
  departments: PublicClubDepartment[]
  idPrefix: string
  highlightedCard: string | null
  departmentName: (department: PublicClubDepartment) => string
  t: (key: string) => string
}) {
  return (
    <div id={id} className="rounded-lg border border-line bg-card p-8">
      <div className="mb-8 text-center">
        <h2 className="inline-flex items-center gap-3 text-2xl font-bold text-foreground">
          <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${iconColor}`}>{icon}</span>
          {title}
        </h2>
        <p className="mt-2 text-ink-2">{description}</p>
      </div>
      {departments.length ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((department, index) => {
            const cardId = `${idPrefix}-${index}`
            return (
              <DepartmentCard
                key={department.id}
                department={department}
                cardId={cardId}
                highlighted={highlightedCard === cardId}
                title={departmentName(department)}
                emptyText={t("clubStructurePage.noMembers")}
                leaderLabel={t("clubStructurePage.deptLeader")}
                deputyLabel={t("clubStructurePage.deptVice")}
                membersLabel={t("clubStructurePage.deptMembers")}
              />
            )
          })}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-ink-3">{t("clubStructurePage.noDepartments")}</p>
      )}
    </div>
  )
}
