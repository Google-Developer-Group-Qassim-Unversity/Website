"use client"

import { Suspense } from "react"
import { Users } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { SemesterSelector } from "@/components/semester-selector"
import { useMembers } from "@/hooks/queries/use-members"
import { MembersSearch } from "./members-search"

interface MembersContentProps {
  heading: string
  subHeadingLabel: string
  currentUniId?: string
  currentUserName?: string
  semester: number
  currentSemester: number
  availableSemesters: number[]
  querySemester?: number
}

export function MembersContent({
  heading,
  subHeadingLabel,
  currentUniId,
  currentUserName,
  semester,
  currentSemester,
  availableSemesters,
  querySemester,
}: MembersContentProps) {
  // Hydrated from the server prefetch, so this renders with data on first
  // paint — no loading branch on initial load or on a revisit within the
  // stale window. Refetches happen in the background, behind the current UI.
  const { data: apiMembers = [] } = useMembers(querySemester)

  const membersCount = apiMembers.length

  const allMembersForSearch = apiMembers.map((m, i) => ({
    ...m,
    id: m.member_id.toString(),
    name: m.member_name,
    rank: i + 1,
    totalPoints: m.total_points ?? 0,
    departmentId: "",
    uni_id: m.uni_id,
  }))

  // Top 100 for initial display (already sorted from the API)
  const topMembersForDisplay = allMembersForSearch.slice(0, 100)

  const foundMember = apiMembers.find((m) => {
    const sUniId = String(m.uni_id || "").trim()
    const targetUniId = String(currentUniId || "").trim()
    return sUniId && targetUniId && sUniId === targetUniId
  })

  return (
    <>
      {/* Header */}
      <div className="mb-12">
        <PageHeader
          icon={Users}
          iconColor="blue"
          heading={heading}
          subHeading={`${membersCount} ${subHeadingLabel}`}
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

      {/* Search Component */}
      <MembersSearch
        members={topMembersForDisplay}
        allMembers={allMembersForSearch}
        membersCount={membersCount}
        currentUniId={currentUniId}
        currentUserName={foundMember?.member_name || currentUserName}
        semester={querySemester}
      />
    </>
  )
}
