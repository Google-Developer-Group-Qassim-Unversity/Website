import { ProjectWall } from "@/components/projects/project-wall"
import { SectionHeader } from "@/components/section-header"
import { fetchProjects } from "@/lib/api/api"
import { getTranslation } from "@/lib/i18n"
import { galleryHref } from "@/lib/projects"
import { projectsEnabled } from "@/lib/projects-switch"
import type { Language } from "@/lib/translations"

/** The newest projects of one event or one member. With none, with projects switched off, or if they don't load, the page goes on without it. */
export async function ProjectSection({ eventId, memberId, title, lang, className }: { eventId?: number; memberId?: number; title: string; lang: Language; className?: string }) {
  if (!(await projectsEnabled())) return null
  const list = await fetchProjects({ event_id: eventId, member_id: memberId, page_size: eventId ? 6 : 24 }).catch(() => null)
  if (!list || list.items.length === 0) return null
  return (
    <section className={className}>
      <SectionHeader title={title} link={eventId && list.meta.total > list.items.length ? { href: galleryHref({ event: eventId }), label: getTranslation(lang, "projects.showAll") } : undefined} />
      <ProjectWall projects={list.items} lang={lang} showEvent={!eventId} />
    </section>
  )
}
