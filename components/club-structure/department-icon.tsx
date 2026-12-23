import type { PublicClubDepartment } from "@/lib/api/types"
import { getPublicDepartmentColor, getPublicDepartmentIcon } from "@/lib/club-structure"
import { DEPARTMENT_ICON_COMPONENTS } from "@/lib/department-icons"
import { cn } from "@/lib/utils"

export function DepartmentIcon({ icon, className = "h-5 w-5 text-primary-foreground" }: { icon: string; className?: string }) {
  const Icon = Object.hasOwn(DEPARTMENT_ICON_COMPONENTS, icon.toLowerCase())
    ? DEPARTMENT_ICON_COMPONENTS[icon.toLowerCase()]
    : DEPARTMENT_ICON_COMPONENTS.users
  return <Icon className={className} aria-hidden="true" />
}

/** A department's icon on a tint of its own colour. */
export function DepartmentTile({ department, className }: { department?: PublicClubDepartment; className?: string }) {
  const color = department ? getPublicDepartmentColor(department) : "var(--blue)"
  return (
    <span
      className={cn("grid size-10 shrink-0 place-items-center rounded-[14px] bg-[color-mix(in_srgb,var(--d)_14%,transparent)] text-(--d) dark:bg-[color-mix(in_srgb,var(--d)_22%,transparent)]", className)}
      style={{ "--d": color } as React.CSSProperties}
    >
      <DepartmentIcon icon={department ? getPublicDepartmentIcon(department) : "users"} className="size-5" />
    </span>
  )
}
