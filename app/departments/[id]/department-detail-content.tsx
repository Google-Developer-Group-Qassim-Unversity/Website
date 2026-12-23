import { notFound } from "next/navigation"
import { DepartmentTile } from "@/components/club-structure/department-icon"
import { PointsPage, type PointsPageSemester } from "@/components/points-page"
import { fetchDepartmentById, fetchPublicClubStructure } from "@/lib/api/api"
import { NotFoundError } from "@/lib/api/errors"
import { getTranslation } from "@/lib/server-i18n"

export async function DepartmentDetailContent({ id, ...page }: PointsPageSemester & { id: string }) {
  const t = (key: string) => getTranslation(page.lang, key)

  let data
  let look
  try {
    // The department's icon is decoration, so the page doesn't fail without it.
    ;[data, look] = await Promise.all([
      fetchDepartmentById(id, page.querySemester),
      fetchPublicClubStructure().then(
        ({ departments }) => departments.find((department) => String(department.id) === id),
        () => undefined,
      ),
    ])
  } catch (error) {
    if (error instanceof NotFoundError) notFound()
    throw error
  }

  return (
    <PointsPage
      {...page}
      name={page.lang === "ar" ? data.department.ar_department_name : data.department.department_name}
      kind={t("departmentDetail.department")}
      tile={<DepartmentTile department={look} className="size-24 rounded-full [&_svg]:size-10" />}
      points={data.department.total_points}
      history={data.history}
      events={data.events}
      emptyText={t("departmentDetail.noHistory")}
      ranking={{ label: t("nav.leaderboard"), href: "/leaderboard?tab=departments" }}
    />
  )
}
