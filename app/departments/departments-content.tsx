"use client"

import { Suspense } from "react"
import { Building2, Settings, Wrench } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SemesterSelector } from "@/components/semester-selector"
import { useDepartments } from "@/hooks/queries/use-departments"
import { DepartmentTypeCard } from "./department-type-card"

interface DepartmentsContentProps {
  lang: string
  heading: string
  subHeadingLabel: string
  specialized: string
  specializedDesc: string
  administrative: string
  administrativeDesc: string
  semester: number
  currentSemester: number
  availableSemesters: number[]
  querySemester?: number
}

export function DepartmentsContent({
  lang,
  heading,
  subHeadingLabel,
  specialized,
  specializedDesc,
  administrative,
  administrativeDesc,
  semester,
  currentSemester,
  availableSemesters,
  querySemester,
}: DepartmentsContentProps) {
  const { data } = useDepartments(querySemester)

  const administrativeDepartments = data?.administrative ?? []
  const practicalDepartments = data?.practical ?? []
  const departmentsCount = administrativeDepartments.length + practicalDepartments.length

  return (
    <>
      {/* Header */}
      <div className="mb-8">
        <PageHeader
          icon={Building2}
          iconColor="green"
          heading={heading}
          subHeading={`${departmentsCount} ${subHeadingLabel}`}
        />
        {availableSemesters.length > 1 && (
          <div className="-mt-6 flex justify-center">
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

      {/* Department Type Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <DepartmentTypeCard
          lang={lang}
          title={specialized}
          description={specializedDesc}
          departments={practicalDepartments}
          icon={Wrench}
          gradientColors={{ from: "from-green-500", to: "to-green-600" }}
          semester={querySemester}
        />
        <DepartmentTypeCard
          lang={lang}
          title={administrative}
          description={administrativeDesc}
          departments={administrativeDepartments}
          icon={Settings}
          gradientColors={{ from: "from-blue-500", to: "to-blue-600" }}
          semester={querySemester}
        />
      </div>
    </>
  )
}
