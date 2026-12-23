"use client"

import { Building2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { DepartmentTile } from "@/components/club-structure/department-icon"
import { RankRow } from "@/components/leaderboard"
import { NoticeCard } from "@/components/notice-card"
import { useDepartments } from "@/hooks/queries/use-departments"
import type { ApiDepartmentPoints, PublicClubDepartment } from "@/lib/api/types"
import { withPlaces } from "@/lib/ranking"
import { withSemesterHref } from "@/lib/semester-param"

/** Specialized and administrative departments earn points differently, so each kind has its own ranking. */
export function DepartmentsRanking({ tabs, looks, semester }: { tabs: React.ReactNode; looks: PublicClubDepartment[]; semester?: number }) {
  const { t, i18n } = useTranslation()
  const { data } = useDepartments(semester)
  const lookOf = new Map(looks.map((department) => [department.id, department]))

  const ranking = (title: string, departments: ApiDepartmentPoints[] = []) => (
    <section>
      <h2 className="mb-3.5 text-[22px] leading-8 font-extrabold text-foreground ltr:tracking-tight lg:mb-5 lg:text-[30px] lg:leading-10">{title}</h2>
      {departments.length === 0 ? (
        <NoticeCard as="h3" icon={Building2} title={t("home.noPoints")} />
      ) : (
        <div className="overflow-hidden rounded-4xl bg-card shadow-card">
          {withPlaces(departments, (department) => department.total_points).map((department) => (
            <RankRow
              key={department.department_id}
              item={{
                id: department.department_id,
                name: i18n.language === "ar" ? department.ar_department_name : department.department_name,
                points: department.total_points,
                place: department.place,
              }}
              href={withSemesterHref(`/departments/${department.department_id}`, semester)}
              tile={<DepartmentTile department={lookOf.get(department.department_id)} />}
            />
          ))}
        </div>
      )}
    </section>
  )

  return (
    <>
      <div className="md:w-fit">{tabs}</div>
      <div className="mt-9 flex flex-col gap-11 lg:mt-12 lg:gap-16">
        {ranking(t("departments.specialized"), data?.practical)}
        {ranking(t("departments.administrative"), data?.administrative)}
      </div>
      <p className="mt-4 text-center text-[15px] text-balance">{t("leaderboard.ties")}</p>
    </>
  )
}
