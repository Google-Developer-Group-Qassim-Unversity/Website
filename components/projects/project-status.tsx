import { Badge } from "@/components/ui/badge"
import type { ProjectStatus as Status } from "@/lib/api/types"
import { getTranslation } from "@/lib/i18n"
import type { Language } from "@/lib/translations"

const TONE = { draft: "secondary", pending: "yellow", approved: "green", rejected: "red" } as const

export function ProjectStatus({ project, lang }: { project: { status: Status; is_hidden?: boolean }; lang: Language }) {
  const hidden = project.status === "approved" && project.is_hidden
  return (
    <Badge variant={hidden ? "secondary" : TONE[project.status]}>
      {getTranslation(lang, `projects.status.${hidden ? "hidden" : project.status}`)}
    </Badge>
  )
}
