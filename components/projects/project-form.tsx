"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { useQueryClient } from "@tanstack/react-query"
import { CloudOff, Loader2, Plus, SearchX, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { NoticeCard } from "@/components/notice-card"
import { PageHeader } from "@/components/page-header"
import { ImagePicker } from "@/components/projects/image-picker"
import { Field, NAME_MAX, TypeSelect } from "@/components/projects/project-fields"
import { ProjectStatus } from "@/components/projects/project-status"
import { TeammatePicker } from "@/components/projects/teammate-picker"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useMyProject } from "@/hooks/queries/use-my-projects"
import { useApi } from "@/hooks/use-api"
import { NotFoundError } from "@/lib/api/errors"
import type { ApiGitHubImport, ApiOwnProject, SaveProjectPayload } from "@/lib/api/types"
import { projectErrorKey } from "@/lib/project-errors"
import type { Language } from "@/lib/translations"

const CONTENT_MAX = 50_000
const MAX_REFERENCES = 8
/** The types that have code to import. The API keeps a repo for these only. */
const WITH_CODE = ["software", "ai", "hardware"]

/** Loads the member's own project, then hands it to the form. */
export function ProjectForm({ id }: { id: string }) {
  const { t } = useTranslation()
  const { data, error, isFetching, refetch } = useMyProject(id)

  if (error && !data) {
    const gone = error instanceof NotFoundError
    return (
      <div className="page max-w-3xl pt-4 lg:pt-14">
        <NoticeCard
          as="h1"
          icon={gone ? SearchX : CloudOff}
          title={t(gone ? "projects.view.notFoundTitle" : "projects.loadFailed")}
          text={t(gone ? "projects.view.notFoundText" : "projects.loadFailedText")}
          action={gone
            ? <Button asChild><Link href="/projects">{t("projects.view.toGallery")}</Link></Button>
            : <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>{t("projects.retry")}</Button>}
        />
      </div>
    )
  }
  return (
    <div className="page max-w-3xl">
      <PageHeader heading={t("projects.form.title")} subHeading={data ? <bdi>{data.event.name}</bdi> : undefined}>
        {data && data.status !== "draft" ? <Button asChild variant="outline"><Link href={`/projects/${id}`}>{t("projects.form.back")}</Link></Button> : null}
      </PageHeader>
      {data ? <Form key={data.id} project={data} /> : <Skeleton className="h-[60vh] rounded-4xl" />}
    </div>
  )
}

const formOf = (project: ApiOwnProject) => ({
  name: project.name,
  type: project.type,
  content: project.content,
  github_url: project.github_url ?? "",
  references: project.references,
  teammates: project.teammates,
  images: project.images,
})
type FormState = ReturnType<typeof formOf>

const isWebAddress = (url: string) => /^https?:\/\/[^\s.]+\.\S+$/i.test(url.trim())

type Asking = "delete" | { readme: string } | null

function Form({ project: loaded }: { project: ApiOwnProject }) {
  const { t, i18n } = useTranslation()
  const api = useApi()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [project, setProject] = useState(loaded)
  const [form, setForm] = useState<FormState>(() => formOf(loaded))
  const [busy, setBusy] = useState<"save" | "preview" | "submit" | "import" | "delete" | null>(null)
  const [asking, setAsking] = useState<Asking>(null)
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }))

  const isDirty = JSON.stringify(form) !== JSON.stringify(formOf(project))
  const canSubmit = project.status === "draft" || project.status === "rejected"
  const hasCode = WITH_CODE.includes(form.type)

  useEffect(() => {
    if (!isDirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty])

  /** A reference nobody filled is not one. */
  const references = form.references.filter((reference) => reference.label.trim() || reference.url.trim())

  const problem = (submitting: boolean) => {
    if (!form.name.trim()) return "projects.error.nameNeeded"
    if (submitting && !form.content.trim()) return "projects.error.contentNeeded"
    if (references.some((reference) => !reference.label.trim() || !isWebAddress(reference.url))) return "projects.error.referenceNeeded"
    return null
  }

  const save = async (action: "save" | "preview" | "submit") => {
    const refused = problem(action === "submit")
    if (refused) return toast.error(t(refused))
    setBusy(action)
    try {
      const payload: SaveProjectPayload = {
        name: form.name.trim(),
        type: form.type,
        content: form.content,
        github_url: (hasCode && form.github_url.trim()) || null,
        references: references.map((reference) => ({ label: reference.label.trim(), url: reference.url.trim() })),
        teammate_ids: form.teammates.flatMap((person) => person.id ?? []),
        image_ids: form.images.map((image) => image.id),
      }
      let saved = await api.patch<ApiOwnProject>(`/projects/${project.id}`, payload)
      setProject(saved)
      setForm(formOf(saved))
      if (action === "submit") saved = await api.post<ApiOwnProject>(`/projects/${project.id}/submit`, {})
      queryClient.setQueryData(["projects", "mine", project.id], saved)
      void queryClient.invalidateQueries({ queryKey: ["projects"], refetchType: "none" })
      toast.success(t(action === "submit" ? "projects.form.submitted" : "projects.form.saved"))
      if (action !== "save") {
        router.push(`/projects/${project.id}`)
        router.refresh()
      } else {
        setBusy(null)
      }
    } catch (error) {
      toast.error(t(projectErrorKey(error)))
      setBusy(null)
    }
  }

  const importReadme = async () => {
    setBusy("import")
    try {
      const repo = await api.post<ApiGitHubImport>("/projects/github", { url: form.github_url.trim() })
      set("github_url", repo.url)
      const readme = (repo.readme || repo.description).slice(0, CONTENT_MAX)
      if (form.content.trim() && form.content !== readme) setAsking({ readme })
      else putReadme(readme)
    } catch (error) {
      toast.error(t(projectErrorKey(error)))
    } finally {
      setBusy(null)
    }
  }
  const putReadme = (readme: string) => {
    set("content", readme)
    setAsking(null)
    toast.success(t("projects.form.githubDone"))
  }

  const remove = async () => {
    setBusy("delete")
    try {
      await api.delete(`/projects/${project.id}`)
      queryClient.removeQueries({ queryKey: ["projects", "mine", project.id] })
      void queryClient.invalidateQueries({ queryKey: ["projects"] })
      toast.success(t("projects.form.deleted"))
      router.replace("/profile")
    } catch (error) {
      toast.error(t(projectErrorKey(error)))
      setBusy(null)
    }
  }

  const spinner = (action: typeof busy) => (busy === action ? <Loader2 className="animate-spin" /> : null)

  return (
    <>
      {project.status === "rejected" && project.rejection_reason ? (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>{t("projects.form.rejectedTitle")}</AlertTitle>
          <AlertDescription><p className="whitespace-pre-line align-page" dir="auto">{project.rejection_reason}</p></AlertDescription>
        </Alert>
      ) : null}

      <form onSubmit={(event) => { event.preventDefault(); void save(canSubmit ? "submit" : "save") }} noValidate className="flex flex-col gap-6 rounded-4xl bg-card px-4.5 py-5 shadow-card md:p-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <ProjectStatus project={project} lang={i18n.language as Language} />
          {project.status === "approved" && !project.is_hidden ? <p className="basis-60 text-[15px] leading-6 max-md:basis-full md:flex-1">{t("projects.form.liveNote")}</p> : null}
        </div>

        <div className="grid gap-x-4.5 gap-y-6 md:grid-cols-[2fr_1fr]">
          <Field label={t("projects.form.name")} htmlFor="project-name">
            <Input id="project-name" dir="auto" className="align-page" value={form.name} maxLength={NAME_MAX} onChange={(event) => set("name", event.target.value)} />
          </Field>
          <Field label={t("projects.form.type")} htmlFor="project-type"><TypeSelect id="project-type" value={form.type} onChange={(type) => set("type", type)} /></Field>
        </div>

        {hasCode ? (
          <Field label={t("projects.form.github")} htmlFor="project-github" optional>
            <div className="flex gap-2 max-sm:flex-col">
              <Input id="project-github" type="url" dir="ltr" value={form.github_url} maxLength={200} placeholder="https://github.com/name/repo" onChange={(event) => set("github_url", event.target.value)} />
              <Button type="button" variant="outline" className="h-12" disabled={!form.github_url.trim() || busy !== null} onClick={() => void importReadme()}>{spinner("import")}{t("projects.form.githubImport")}</Button>
            </div>
          </Field>
        ) : null}

        <Field label={t("projects.form.content")} htmlFor="project-content" hint={t("projects.form.contentHint")}>
          <Textarea id="project-content" aria-describedby="project-content-hint" dir="auto" className="field-sizing-content max-h-[70vh] min-h-72 align-page" value={form.content} maxLength={CONTENT_MAX} placeholder={t("projects.form.contentPlaceholder")} onChange={(event) => set("content", event.target.value)} />
        </Field>

        <Field label={t("projects.form.images")} hint={t("projects.form.imagesHint")} optional>
          <ImagePicker projectId={project.id} value={form.images} onChange={(update) => setForm((current) => ({ ...current, images: update(current.images) }))} />
        </Field>

        <Field label={t("projects.form.teammates")} hint={t("projects.form.teammatesHint")} optional>
          <TeammatePicker eventId={project.event.id} value={form.teammates} onChange={(people) => set("teammates", people)} />
        </Field>

        <Field label={t("projects.form.references")} hint={t("projects.form.referencesHint")} optional>
          {form.references.length > 0 ? (
            <ul className="mb-2.5 flex flex-col gap-2.5">
              {form.references.map((reference, index) => {
                const change = (part: Partial<typeof reference>) => set("references", form.references.map((other, at) => (at === index ? { ...other, ...part } : other)))
                return (
                  <li key={index} className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_44px]">
                    <Input dir="auto" className="align-page" value={reference.label} maxLength={120} aria-label={t("projects.form.referenceLabel")} placeholder={t("projects.form.referenceLabel")} onChange={(event) => change({ label: event.target.value })} />
                    <Input type="url" dir="ltr" className="max-sm:col-start-1 max-sm:row-start-2" value={reference.url} maxLength={500} aria-label={t("projects.form.referenceUrl")} placeholder="https://" onChange={(event) => change({ url: event.target.value })} />
                    <Button type="button" variant="ghost" size="icon" aria-label={t("projects.form.removeReference")} title={t("projects.form.removeReference")} onClick={() => set("references", form.references.filter((_, at) => at !== index))}><Trash2 /></Button>
                  </li>
                )
              })}
            </ul>
          ) : null}
          {form.references.length < MAX_REFERENCES ? (
            <Button type="button" variant="outline" onClick={() => set("references", [...form.references, { label: "", url: "" }])}><Plus />{t("projects.form.addReference")}</Button>
          ) : null}
        </Field>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-line pt-5">
          <Button type="submit" size="lg" disabled={busy !== null} className="max-sm:w-full">
            {spinner(canSubmit ? "submit" : "save")}
            {t(project.status === "draft" ? "projects.form.submit" : project.status === "rejected" ? "projects.form.resubmit" : "projects.form.save")}
          </Button>
          {canSubmit ? <Button type="button" size="lg" variant="outline" disabled={busy !== null} onClick={() => void save("save")} className="max-sm:w-full">{spinner("save")}{t(project.status === "draft" ? "projects.form.saveDraft" : "projects.form.save")}</Button> : null}
          <Button type="button" size="lg" variant="ghost" disabled={busy !== null} onClick={() => void save("preview")} className="max-sm:w-full">{spinner("preview")}{t("projects.form.preview")}</Button>
          <Button type="button" size="lg" variant="ghost" disabled={busy !== null} onClick={() => setAsking("delete")} className="text-red hover:text-red max-sm:w-full sm:ms-auto">{t("projects.form.delete")}</Button>
        </div>
      </form>

      <AlertDialog open={asking !== null} onOpenChange={(open) => { if (!open) setAsking(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t(asking === "delete" ? "projects.form.deleteTitle" : "projects.form.githubReplaceTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t(asking === "delete" ? "projects.form.deleteText" : "projects.form.githubReplaceText")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("projects.form.cancel")}</AlertDialogCancel>
            {asking === "delete" ? (
              <Button variant="destructive" disabled={busy !== null} onClick={() => void remove()}>{spinner("delete")}{t("projects.form.delete")}</Button>
            ) : asking ? (
              <Button onClick={() => putReadme(asking.readme)}>{t("projects.form.githubReplace")}</Button>
            ) : null}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
