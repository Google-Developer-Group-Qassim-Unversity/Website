import Link from "next/link"
import { DepartmentIcon } from "@/components/club-structure/department-icon"
import { fetchPublicClubStructure } from "@/lib/api/api"
import type { PublicClubDepartment } from "@/lib/api/types"
import { getPublicDepartmentColor, getPublicDepartmentIcon, isBoardDepartment } from "@/lib/club-structure"
import type { Language } from "@/lib/translations"
import { StatsSection } from "./stats-section"

/** The club in one sentence, with its departments under it. */
export async function DepartmentsSection({ lang }: { lang: Language }) {
  let departments: PublicClubDepartment[] = []
  try {
    departments = (await fetchPublicClubStructure()).departments.filter((department) => !isBoardDepartment(department))
  } catch (error) {
    console.error("Failed to load the departments", error)
  }

  return (
    <section className="page text-center">
      <StatsSection lang={lang} departments={departments.length} />
      <ul className="mx-auto grid max-w-[860px] grid-cols-2 justify-center gap-2 max-[380px]:grid-cols-1 md:flex md:flex-wrap md:gap-2.5">
        {departments.map((department) => (
          <li key={department.id}>
            <Link
              href={department.show_in_leaderboard ? `/departments/${department.id}` : "/club-structure"}
              className="flex h-full min-h-13 items-center gap-2.5 rounded-[18px] bg-card py-2 ps-2 pe-3 text-start text-[14px] leading-[1.35] font-bold text-foreground shadow-card transition-shadow hover:shadow-float md:rounded-full md:pe-4.5 md:text-[15px]"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--d)_14%,transparent)] text-(--d) md:rounded-full dark:bg-[color-mix(in_srgb,var(--d)_22%,transparent)]" style={{ "--d": getPublicDepartmentColor(department) } as React.CSSProperties}>
                <DepartmentIcon icon={getPublicDepartmentIcon(department)} className="size-4.5" />
              </span>
              {lang === "ar" ? department.ar_name : department.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
