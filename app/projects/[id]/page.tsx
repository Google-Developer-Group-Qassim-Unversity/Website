import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"
import { ExternalLink, Github } from "lucide-react"
import { EventPoster } from "@/components/event-poster"
import { PageBreadcrumb } from "@/components/page-breadcrumb"
import { OwnerBar } from "@/components/projects/owner-bar"
import { POSTER, ProjectShapes, WholePicture } from "@/components/projects/project-cover"
import { ProjectText } from "@/components/projects/project-text"
import { VisitCounter } from "@/components/projects/visit-counter"
import { ShareButton } from "@/components/share-button"
import { Button } from "@/components/ui/button"
import { ImageZoom } from "@/components/ui/shadcn-io/image-zoom"
import { fetchPrivateProject, fetchProject } from "@/lib/api/api"
import { NotFoundError } from "@/lib/api/errors"
import type { ApiProjectDetail } from "@/lib/api/types"
import { makers, nameStep, projectColour } from "@/lib/projects"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

interface ProjectPageProps {
  params: Promise<{ id: string }>
}

/** The project as anyone sees it, or else as its owner and its reviewers do. */
const getProject = cache(async (id: string): Promise<ApiProjectDetail | null> => {
  try {
    return await fetchProject(id)
  } catch (error) {
    if (error instanceof NotFoundError) return fetchPrivateProject(id)
    throw error
  }
})

const isPublic = (project: ApiProjectDetail) => project.status === "approved" && !project.is_hidden

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { id } = await params
  const project = await getProject(id).catch(() => null)
  if (!project) return { title: "Project", robots: { index: false } }
  return {
    title: project.name,
    description: project.excerpt || undefined,
    alternates: { canonical: `/projects/${project.id}` },
    robots: isPublic(project) ? undefined : { index: false },
    openGraph: project.cover ? { images: [{ url: project.cover.url, width: project.cover.width, height: project.cover.height }] } : undefined,
  }
}

const HERO_NAME = ["text-[52px] lg:text-[100px]", "text-[42px] lg:text-[76px]", "text-[33px] lg:text-[54px]", "text-[27px] lg:text-[40px]"]

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params
  const [project, lang] = await Promise.all([getProject(id), getLanguageFromCookies()])
  if (!project) notFound()
  const t = (key: string) => getTranslation(lang, key)

  const colour = projectColour(project.id)
  const pictures = project.images.filter((image) => image.id !== project.cover?.id)

  return (
    <div className="page pt-2 lg:pt-8">
      {isPublic(project) ? <VisitCounter projectId={project.id} /> : null}
      <PageBreadcrumb className="mb-4 lg:mb-5" items={[{ label: t("nav.home"), href: "/" }, { label: t("projects.view.gallery"), href: "/projects" }, { label: project.name }]} />
      <OwnerBar project={{ id: project.id, status: project.status, is_hidden: project.is_hidden, owner: project.owner, teammates: project.teammates }} />

      <section className={cn("grid overflow-hidden rounded-4xl lg:min-h-[460px] lg:grid-cols-[1.05fr_1fr]", POSTER[colour].ground)}>
        <div className="flex min-w-0 flex-col p-6 pb-5 lg:p-12 lg:pb-10">
          <p className="font-bold">{t(`projects.type.${project.type}`)}</p>
          <h1 className={cn(HERO_NAME[nameStep(project.name)], "mt-1 pb-[.14em] leading-[1.12] font-black text-balance wrap-break-word text-inherit ltr:tracking-tight")}>
            <bdi>{project.name}</bdi>
          </h1>
          <ul className="mt-auto flex flex-wrap gap-2 pt-5">
            {makers(project).map((person, index) => <li key={person.id ?? `gone-${index}`}><Maker person={person} /></li>)}
          </ul>
        </div>
        <div className={cn("relative min-h-64 lg:min-h-0", project.cover && "p-4 pt-0 lg:p-6 lg:ps-0")}>
          {project.cover ? (
            <div className="size-full" style={{ "--shape": project.cover.width / project.cover.height } as React.CSSProperties}><ImageZoom zoomMargin={20} zoomImg={{ src: project.cover.url }} className="aspect-(--shape) max-h-96 w-full lg:aspect-auto lg:h-full lg:max-h-[560px] [&_[data-rmiz-content]]:size-full [&>div]:size-full">
              <WholePicture image={project.cover} sizes="(max-width: 1023px) 92vw, 560px" priority />
            </ImageZoom></div>
          ) : (
            <ProjectShapes id={project.id} colour={colour} className="absolute inset-0 bg-black/15" />
          )}
        </div>
      </section>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-9 lg:mt-13 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
        <EventAside project={project} lang={lang} />
        <article className="min-w-0 lg:order-first">
          <ProjectText html={project.content_html} />

          {pictures.length > 0 ? (
            <section aria-label={t("projects.view.images")} className={cn("mt-10 grid gap-3 lg:gap-4", pictures.length > 1 && "sm:grid-cols-2")}>
              {pictures.map((image) => (
                <ImageZoom key={image.id} zoomMargin={20} zoomImg={{ src: image.url }}>
                  <Image src={image.url} alt={project.name} width={image.width} height={image.height} sizes="(max-width: 1023px) 92vw, 780px" className="max-h-[560px] w-full rounded-3xl bg-surface-3 object-contain" />
                </ImageZoom>
              ))}
            </section>
          ) : null}

          {project.references.length > 0 ? (
            <section className="mt-10">
              <h2 className="text-2xl leading-9 font-extrabold">{t("projects.view.references")}</h2>
              <ul className="mt-1.5">
                {project.references.map((reference, index) => (
                  <li key={index}>
                    <a href={reference.url} target="_blank" rel="noopener noreferrer nofollow ugc" className="inline-flex min-h-11 max-w-full items-center gap-2 text-[17px] font-bold text-blue underline-offset-4 hover:underline">
                      <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
                      <bdi className="min-w-0 wrap-break-word">{reference.label}</bdi>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
      </div>
    </div>
  )
}

function Maker({ person }: { person: ApiProjectDetail["owner"] }) {
  const look = "inline-flex min-h-11 items-center rounded-full bg-white px-4.5 text-base font-bold text-[#101114]"
  // A deleted account leaves its name, with no profile behind it.
  if (person.id === null) return <span className={look}><bdi>{person.name}</bdi></span>
  return <Link href={`/members/${person.id}`} className={cn(look, "underline-offset-4 outline-none hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current")}><bdi>{person.name}</bdi></Link>
}

/** The course it came from. On a phone it comes before the write-up: it is what the page asks a visitor to do. */
function EventAside({ project, lang }: { project: ApiProjectDetail; lang: Language }) {
  const t = (key: string) => getTranslation(lang, key)
  const { event, department } = project
  const day = event.start_date
    ? new Intl.DateTimeFormat(lang === "ar" ? "ar-u-ca-gregory-nu-latn" : "en-GB", { month: "long", year: "numeric" }).format(new Date(event.start_date))
    : null
  return (
    <aside className="flex flex-col gap-2.5 lg:sticky lg:top-26 lg:self-start">
      <div className="flex gap-4 rounded-3xl max-lg:bg-card max-lg:p-3 max-lg:shadow-card lg:flex-col lg:gap-3">
        {event.id !== null ? <EventPoster event={{ id: event.id, name: event.name, image_url: event.image_url ?? null }} sizes="(max-width: 1023px) 96px, 300px" className="w-24 self-start rounded-2xl lg:w-full lg:rounded-3xl" /> : null}
        <div className="flex min-w-0 flex-1 flex-col max-lg:py-1 max-lg:pe-1">
          <p className="text-[15px]">{t("projects.view.startedIn")}</p>
          <h2 className="text-lg leading-7 font-extrabold wrap-break-word lg:text-[22px] lg:leading-8"><bdi>{event.name}</bdi></h2>
          <p className="text-[15px]">
            {[department && ((lang === "ar" && department.ar_name) || department.name), day].filter(Boolean).join(lang === "ar" ? "، " : ", ")}
          </p>
          {event.id !== null ? (
            <Button asChild className="mt-2.5 self-start bg-blue text-white hover:bg-blue/90 lg:self-stretch dark:text-pill-ink"><Link href={`/events/${event.id}`}>{t("projects.seeEvent")}</Link></Button>
          ) : null}
        </div>
      </div>
      <div className="flex gap-2.5 lg:flex-col">
        {project.github_url ? (
          <Button asChild variant="outline" size="lg" className="flex-1 lg:flex-none"><a href={project.github_url} target="_blank" rel="noopener noreferrer nofollow ugc"><Github />{t("projects.view.github")}</a></Button>
        ) : null}
        {isPublic(project) ? <ShareButton title={project.name} label={t("projects.view.share")} copiedLabel={t("projects.view.linkCopied")} className={project.github_url ? "max-md:w-12 max-md:px-0" : "flex-1 lg:flex-none [&>span]:not-sr-only"} /> : null}
      </div>
    </aside>
  )
}
