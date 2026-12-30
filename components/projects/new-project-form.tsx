"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { useQueryClient } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Field, NAME_MAX, TypeSelect } from "@/components/projects/project-fields"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { useApi } from "@/hooks/use-api"
import type { ApiOwnProject, ApiProjectEvent, ProjectType } from "@/lib/api/types"
import { projectErrorKey } from "@/lib/project-errors"

/** Starts a draft, so pictures and teammates have a project to belong to, then opens the full form. */
export function NewProjectForm({ events, eventId }: { events: ApiProjectEvent[]; eventId?: number }) {
  const { t } = useTranslation()
  const api = useApi()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [event, setEvent] = useState(eventId ?? events[0].id)
  const [name, setName] = useState("")
  const [type, setType] = useState<ProjectType>("software")
  const [isSaving, setIsSaving] = useState(false)

  const start = async (submit: React.FormEvent) => {
    submit.preventDefault()
    if (!name.trim()) return toast.error(t("projects.error.nameNeeded"))
    setIsSaving(true)
    try {
      const project = await api.post<ApiOwnProject>("/projects", { event_id: event, name: name.trim(), type })
      void queryClient.invalidateQueries({ queryKey: ["projects"] })
      router.replace(`/projects/${project.id}/edit`)
    } catch (error) {
      toast.error(t(projectErrorKey(error)))
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={start} noValidate className="flex flex-col gap-5 rounded-4xl bg-card px-4.5 py-5 shadow-card md:p-7">
      <Field label={t("projects.new.event")} htmlFor="project-event">
        <NativeSelect id="project-event" value={event ?? ""} onChange={(change) => setEvent(Number(change.target.value))}>
          {events.map((item) => <NativeSelectOption key={item.id} value={item.id ?? ""}>{item.name}</NativeSelectOption>)}
        </NativeSelect>
      </Field>
      <Field label={t("projects.form.name")} htmlFor="project-name">
        <Input id="project-name" dir="auto" className="align-page" value={name} maxLength={NAME_MAX} onChange={(change) => setName(change.target.value)} autoFocus />
      </Field>
      <Field label={t("projects.form.type")} htmlFor="project-type"><TypeSelect id="project-type" value={type} onChange={setType} /></Field>
      <Button type="submit" size="lg" disabled={isSaving}>{isSaving ? <Loader2 className="animate-spin" /> : null}{t("projects.new.start")}</Button>
    </form>
  )
}
