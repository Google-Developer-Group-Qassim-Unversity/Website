import { Suspense } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Award, Building2, TrendingUp } from "lucide-react"
import { fetchDepartmentById } from "@/lib/api/api"
import { NotFoundError } from "@/lib/api/errors"
import { notFound } from "next/navigation"
import { getTranslation } from "@/lib/server-i18n"
import { withSemesterHref } from "@/lib/semester-param"
import { PageBreadcrumb } from "@/components/page-breadcrumb"
import { PointsHistoryList } from "@/components/points-history-list"
import { SemesterSelector } from "@/components/semester-selector"
import type { Language } from "@/lib/translations"

interface DepartmentDetailContentProps {
  id: string
  lang: Language
  semester: number
  currentSemester: number
  availableSemesters: number[]
  querySemester?: number
}

export async function DepartmentDetailContent({
  id,
  lang,
  semester,
  currentSemester,
  availableSemesters,
  querySemester,
}: DepartmentDetailContentProps) {
  const t = (key: string) => getTranslation(lang, key)

  let departmentData
  try {
    departmentData = await fetchDepartmentById(id, querySemester)
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound()
    }
    throw error
  }

  const displayName =
    lang === "ar" ? departmentData.department.ar_department_name : departmentData.department.department_name

  return (
    <>
      <PageBreadcrumb
        className="mb-6"
        items={[
          { label: t("nav.home"), href: "/" },
          { label: t("nav.departments"), href: withSemesterHref("/departments", querySemester) },
          { label: displayName },
        ]}
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-green-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{displayName}</h1>
            <p className="text-gray-600 dark:text-gray-300">{t("departmentDetail.detailedLog")}</p>
          </div>
        </div>
        {availableSemesters.length > 1 && (
          <Suspense>
            <SemesterSelector
              currentSemester={semester}
              defaultSemester={currentSemester}
              availableSemesters={availableSemesters}
            />
          </Suspense>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Department Info */}
        <div className="lg:col-span-1">
          <Card className="bg-white/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-green-600" />
                {t("departmentDetail.departmentProfile")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
                  <Building2 className="h-10 w-10 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{displayName}</h2>
                <p className="text-gray-500">{t("departmentDetail.department")}</p>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{t("departmentDetail.totalPoints")}</span>
                  <span className="font-bold text-green-600 text-lg">{departmentData.department.total_points}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Points History */}
        <div className="lg:col-span-2">
          <Card className="bg-white/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                {t("departmentDetail.pointsHistory")}
              </CardTitle>
              <CardDescription>{t("departmentDetail.detailedLog")}</CardDescription>
            </CardHeader>
            <CardContent>
              <PointsHistoryList
                history={departmentData.history}
                events={departmentData.events}
                lang={lang}
                emptyText={t("departmentDetail.noHistory")}
                pointsLabel={t("departmentDetail.points")}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
