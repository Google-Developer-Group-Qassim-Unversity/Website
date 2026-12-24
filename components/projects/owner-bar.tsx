"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Loader2, PencilLine } from "lucide-react"
import { toast } from "sonner"
import { ProjectStatus } from "@/components/projects/project-status"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { useApi } from "@/hooks/use-api"
import { useCurrentMember } from "@/hooks/queries/use-current-member"
import { useMyProject } from "@/hooks/queries/use-my-projects"
import type { ApiProjectDetail } from "@/lib/api/types"
import { projectErrorKey } from "@/lib/project-errors"
import type { Language } from "@/lib/translations"

/** Above a project, for the people it is about: where it stands and what they can do. Nothing for anyone else. */
export function OwnerBar({ project }: { project: Pick<ApiProjectDetail, "id" | "status" | "is_hidden" | "owner" | "teammates"> }) {
  const { t, i18n } = useTranslation()
  const { data: member } = useCurrentMember()
  const isOwner = !!member && project.owner.id === member.id
  const { data: own } = useMyProject(project.id, isOwner)

  if (!member) return null
  // The page itself may be from a moment before the last change. The owner's own copy is not.
  const current = own ?? project
  const isPublic = current.status === "approved" && !current.is_hidden

  if (isOwner) {
    return (
      <Bar badge={<ProjectStatus project={current} lang={i18n.language as Language} />} action={<Button asChild variant="outline"><Link href={`/projects/${project.id}/edit`}><PencilLine />{t("projects.owner.edit")}</Link></Button>}>
        <p>{t(`projects.owner.${current.status === "approved" && current.is_hidden ? "hidden" : current.status}`)}</p>
        {current.status === "rejected" && own?.rejection_reason ? (
          <p className="mt-0.5 font-bold whitespace-pre-line text-foreground align-page" dir="auto">{own.rejection_reason}</p>
        ) : null}
      </Bar>
    )
  }
  if (project.teammates.some((person) => person.id === member.id)) return isPublic ? <Leave id={project.id} /> : null
  if (isPublic) return null
  return <Bar badge={<ProjectStatus project={project} lang={i18n.language as Language} />}><p>{t("projects.owner.reviewer")}</p></Bar>
}

function Bar({ badge, action, children }: { badge: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl bg-card px-5 py-4 shadow-card lg:mb-4">
      {badge}
      <div className="min-w-0 flex-1 basis-60">{children}</div>
      {action}
    </div>
  )
}

/** For a teammate: someone else put their name here, so they can take it off. */
function Leave({ id }: { id: string }) {
  const { t } = useTranslation()
  const api = useApi()
  const router = useRouter()
  const [isLeaving, setIsLeaving] = useState(false)
  const [open, setOpen] = useState(false)

  const leave = async () => {
    setIsLeaving(true)
    try {
      await api.delete(`/projects/${id}/teammates/me`)
      toast.success(t("projects.owner.left"))
      setOpen(false)
      router.refresh()
    } catch (error) {
      toast.error(t(projectErrorKey(error)))
    } finally {
      setIsLeaving(false)
    }
  }

  return (
    <div className="mb-2 flex justify-end">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild><Button variant="ghost" size="sm">{t("projects.owner.leave")}</Button></AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("projects.owner.leaveTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("projects.owner.leaveText")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("projects.form.cancel")}</AlertDialogCancel>
            <Button variant="destructive" disabled={isLeaving} onClick={() => void leave()}>{isLeaving ? <Loader2 className="animate-spin" /> : null}{t("projects.owner.leave")}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
