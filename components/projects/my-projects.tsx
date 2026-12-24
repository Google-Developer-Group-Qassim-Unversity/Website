"use client"

import Image from "next/image"
import Link from "next/link"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { ChevronRight, Shapes } from "lucide-react"
import { NoticeCard } from "@/components/notice-card"
import { POSTER, ProjectShapes } from "@/components/projects/project-cover"
import { ProjectStatus } from "@/components/projects/project-status"
import { SectionHeader } from "@/components/section-header"
import { Button } from "@/components/ui/button"
import { useMyProjects, useProjectEvents } from "@/hooks/queries/use-my-projects"
import { projectColour } from "@/lib/projects"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

/** On the member's own profile: every project of theirs and where it stands. Nothing for someone with none to add. */
export function MyProjects() {
  const { t, i18n } = useTranslation()
  const { data: projects } = useMyProjects()
  const { data: events } = useProjectEvents()
  if (!projects || !events || projects.length + events.length === 0) return null

  return (
    <section id="projects" className="scroll-mt-28">
      <SectionHeader title={t("projects.mine.title")} link={projects.length > 0 && events.length > 0 ? { href: "/projects/new", label: t("projects.add") } : undefined} />
      {projects.length === 0 ? (
        <NoticeCard as="h3" icon={Shapes} title={t("projects.mine.emptyTitle")} text={t("projects.mine.emptyText", { event: events[0].name, interpolation: { escapeValue: false } })} action={<Button asChild><Link href="/projects/new">{t("projects.add")}</Link></Button>} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-4xl bg-card shadow-card">
          {projects.map((project) => {
            const colour = projectColour(project.id)
            return (
              <li key={project.id}>
                <Link href={project.status === "draft" || project.status === "rejected" ? `/projects/${project.id}/edit` : `/projects/${project.id}`} className="flex items-center gap-3.5 px-4 py-3.5 transition-colors outline-none hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:gap-5 lg:px-6">
                  <span className={cn("relative block size-16 shrink-0 self-start overflow-hidden rounded-2xl lg:h-18 lg:w-24", POSTER[colour].ground)}>
                    {project.cover ? <Image src={project.cover.url} alt="" fill sizes="96px" className="object-cover" /> : <ProjectShapes id={project.id} colour={colour} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <b dir="auto" className="align-page line-clamp-2 text-lg leading-7 text-foreground">{project.name}</b>
                    <span dir="auto" className="align-page line-clamp-1 text-[15px] leading-6">{project.event.name}</span>
                    {project.status === "rejected" && project.rejection_reason ? <span dir="auto" className="align-page mt-1 line-clamp-3 text-[15px] leading-6 text-red-ink">{project.rejection_reason}</span> : null}
                    <span className="mt-1.5 block sm:hidden"><ProjectStatus project={project} lang={i18n.language as Language} /></span>
                  </span>
                  <span className="max-sm:hidden"><ProjectStatus project={project} lang={i18n.language as Language} /></span>
                  <ChevronRight className="size-4.5 shrink-0 text-ink-3 rtl:-scale-x-100" aria-hidden="true" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
