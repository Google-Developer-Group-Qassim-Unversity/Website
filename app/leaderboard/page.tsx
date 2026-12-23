import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { HydrationBoundary, dehydrate } from "@tanstack/react-query"
import { currentUser } from "@clerk/nextjs/server"
import { PageHeader } from "@/components/page-header"
import { SemesterSelector } from "@/components/semester-selector"
import { fetchPublicClubStructure } from "@/lib/api/api"
import type { PublicClubDepartment } from "@/lib/api/types"
import { departmentsQuery, membersQuery } from "@/lib/queries"
import { getQueryClient } from "@/lib/query-client"
import { resolveSemesterParam } from "@/lib/semester-param"
import { getSemesters } from "@/lib/semesters"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"
import { cn } from "@/lib/utils"
import { DepartmentsRanking } from "./departments-ranking"
import { MembersRanking } from "./members-ranking"

interface LeaderboardPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ searchParams }: LeaderboardPageProps): Promise<Metadata> {
  const isDepartments = (await searchParams).tab === "departments"
  return {
    title: isDepartments ? "Departments leaderboard" : "Leaderboard",
    description: isDepartments
      ? "See how each GDG on Campus department is ranking by points across specialized and administrative teams."
      : "See the GDG on Campus members leaderboard, ranked by points earned across events and activities.",
    alternates: { canonical: isDepartments ? "/leaderboard?tab=departments" : "/leaderboard" },
  }
}

/** The icons and colours of the departments live with the club structure, which is not worth failing the ranking for. */
async function loadDepartmentLooks(): Promise<PublicClubDepartment[]> {
  try {
    return (await fetchPublicClubStructure()).departments
  } catch (error) {
    console.error("Failed to load the departments' icons", error)
    return []
  }
}

export default async function LeaderboardPage({ searchParams }: LeaderboardPageProps) {
  const lang = await getLanguageFromCookies()
  const t = (key: string) => getTranslation(lang, key)

  const sp = await searchParams
  const isDepartments = sp.tab === "departments"
  const { current_semester, semesters } = await getSemesters()
  const { semester, querySemester } = resolveSemesterParam(sp.semester, current_semester, semesters)

  const queryClient = getQueryClient()
  // Only the open tab is fetched, so its rows are in the HTML and the other costs nothing.
  const [user, looks] = await Promise.all([
    isDepartments ? null : currentUser(),
    isDepartments ? loadDepartmentLooks() : [],
    isDepartments ? queryClient.prefetchQuery(departmentsQuery(querySemester)) : queryClient.prefetchQuery(membersQuery(querySemester)),
  ])

  const tabHref = (tab?: "departments") => {
    const query = new URLSearchParams()
    if (tab) query.set("tab", tab)
    if (querySemester != null) query.set("semester", String(querySemester))
    return `/leaderboard${query.size > 0 ? `?${query}` : ""}`
  }

  const tabs = (
    <nav aria-label={t("nav.leaderboard")} className="grid h-12 shrink-0 grid-cols-2 gap-1 rounded-[18px] bg-surface-3 p-1 md:h-13 dark:bg-surface-2">
      {[
        { href: tabHref(), label: t("nav.members"), current: !isDepartments },
        { href: tabHref("departments"), label: t("nav.departments"), current: isDepartments },
      ].map(({ href, label, current }) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          scroll={false}
          aria-current={current ? "page" : undefined}
          className={cn(
            "grid place-items-center rounded-[14px] px-5 text-[15px] font-bold outline-none transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            current ? "bg-card text-foreground shadow-card dark:bg-surface-3" : "text-ink-2 hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  )

  return (
    <div className="overflow-x-clip">
      <div className="page lg:max-w-[920px]">
        <PageHeader heading={t("nav.leaderboard")}>
          {semesters.length > 1 ? (
            <Suspense>
              <SemesterSelector currentSemester={semester} defaultSemester={current_semester} availableSemesters={semesters} />
            </Suspense>
          ) : null}
        </PageHeader>
        <HydrationBoundary state={dehydrate(queryClient)}>
          {isDepartments ? (
            <DepartmentsRanking tabs={tabs} looks={looks} semester={querySemester} />
          ) : (
            <MembersRanking
              key={semester}
              tabs={tabs}
              uniId={user?.publicMetadata?.uni_id as string | undefined}
              userName={user?.publicMetadata?.fullArabicName as string | undefined}
              semester={querySemester}
            />
          )}
        </HydrationBoundary>
      </div>
    </div>
  )
}
