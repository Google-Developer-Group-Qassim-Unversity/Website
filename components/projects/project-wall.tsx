import Link from "next/link"
import { POSTER, ProjectShapes, WholePicture } from "@/components/projects/project-cover"
import type { ApiProjectCard } from "@/lib/api/types"
import { getTranslation } from "@/lib/i18n"
import { makers, nameStep, wallColours, wallLayout, type ProjectColour, type TileSize } from "@/lib/projects"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

/** The name's size in px on a phone and on a desktop, from a short name to a long one. */
const NAME_SIZE: Record<TileSize, { phone: number[]; desktop: number[] }> = {
  solo: { phone: [44, 36, 29, 24], desktop: [84, 66, 50, 38] },
  big: { phone: [44, 36, 29, 24], desktop: [62, 50, 38, 30] },
  tall: { phone: [30, 26, 22, 19], desktop: [38, 32, 27, 23] },
  wide: { phone: [30, 26, 22, 19], desktop: [38, 32, 26, 22] },
  small: { phone: [23, 20, 18, 16], desktop: [30, 26, 22, 19] },
}

/** How many cells it takes: see TILE_SPAN, which the layout is worked out from. */
const CELLS: Record<TileSize, string> = {
  solo: "col-span-2 row-span-2 lg:col-span-4",
  big: "col-span-2 row-span-2",
  tall: "max-lg:col-span-2 lg:row-span-2",
  wide: "col-span-2",
  small: "",
}

/** The picture goes beside the words where the tile is wider than it is tall. */
const DIRECTION: Record<TileSize, string> = {
  solo: "flex-col lg:flex-row",
  big: "flex-col",
  tall: "max-lg:flex-row lg:flex-col",
  wide: "flex-row",
  small: "flex-col",
}

const PICTURE_SIZES: Record<TileSize, string> = {
  solo: "(max-width: 1023px) 92vw, 560px",
  big: "(max-width: 1023px) 92vw, 560px",
  tall: "(max-width: 1023px) 46vw, 270px",
  wide: "(max-width: 1023px) 46vw, 290px",
  small: "(max-width: 1023px) 46vw, 270px",
}

/** Projects as a wall of posters. The first is the biggest. */
export function ProjectWall({ projects, lang, showEvent = true, priority }: { projects: ApiProjectCard[]; lang: Language; /** Off where every project is from the same event. */ showEvent?: boolean; priority?: boolean }) {
  const sizes = wallLayout(projects.length)
  const colours = wallColours(projects.map((project) => project.id), sizes)
  return (
    <ul className="grid auto-rows-[248px] grid-flow-dense grid-cols-2 gap-3 lg:auto-rows-[292px] lg:grid-cols-4 lg:gap-4">
      {projects.map((project, index) => (
        <li key={project.id} className={cn("flex min-w-0", CELLS[sizes[index]])}>
          <ProjectTile project={project} size={sizes[index]} colour={colours[index]} lang={lang} showEvent={showEvent} priority={priority && index === 0} />
        </li>
      ))}
    </ul>
  )
}

function ProjectTile({ project, size, colour, lang, showEvent, priority }: { project: ApiProjectCard; size: TileSize; colour: ProjectColour; lang: Language; showEvent: boolean; priority?: boolean }) {
  const step = nameStep(project.name)
  const large = size === "big" || size === "solo"
  const names = makers(project).map((person) => person.name).join(lang === "ar" ? "، " : ", ")
  return (
    <Link
      href={`/projects/${project.id}`}
      className={cn(
        "group relative flex min-h-0 w-full min-w-0 overflow-hidden rounded-3xl outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring lg:rounded-4xl",
        DIRECTION[size],
        POSTER[colour].ground,
      )}
    >
      <span
        className={cn(
          "flex min-w-0 flex-col p-4 pb-3 lg:p-6 lg:pb-4",
          (size === "wide" || size === "tall") && "max-lg:flex-1 max-lg:justify-center",
          size === "wide" && "lg:flex-1 lg:justify-center",
          size === "solo" && "lg:flex-1 lg:justify-center lg:p-12",
        )}
      >
        <b
          dir="auto"
          className="line-clamp-3 align-page -mb-[.14em] pb-[.26em] text-[length:var(--name)] leading-[1.16] font-black text-balance wrap-break-word text-inherit decoration-[.07em] underline-offset-[.16em] group-hover:underline lg:text-[length:var(--name-lg)]"
          style={{ "--name": `${NAME_SIZE[size].phone[step]}px`, "--name-lg": `${NAME_SIZE[size].desktop[step]}px` } as React.CSSProperties}
        >
          {project.name}
        </b>
        {large && project.excerpt ? (
          <span dir="auto" className="mt-1 line-clamp-2 align-page text-base leading-6 lg:text-[19px] lg:leading-7">{project.excerpt}</span>
        ) : null}
        <span dir="auto" className={cn("line-clamp-2 align-page leading-snug font-bold", large ? "mt-2 text-base lg:mt-3 lg:text-lg" : "mt-1 text-sm lg:text-base")}>{names}</span>
        {showEvent ? (
          <span dir="auto" className={cn("line-clamp-1 align-page leading-snug", large ? "text-sm lg:text-base" : "text-[13px] lg:text-sm")}>{project.event.name}</span>
        ) : null}
      </span>
      <span
        className={cn(
          "relative block min-h-0 min-w-0 flex-1",
          project.cover && (large ? "m-4 mt-1 lg:m-6 lg:mt-1" : "m-3 mt-0.5 lg:m-4 lg:mt-0.5"),
          project.cover && size === "solo" && "lg:m-8",
          project.cover && (size === "wide" || size === "tall") && "max-lg:m-3 max-lg:ms-0",
          project.cover && size === "wide" && "lg:m-4 lg:ms-0",
        )}
      >
        {project.cover ? (
          <WholePicture image={project.cover} sizes={PICTURE_SIZES[size]} priority={priority} className={size === "tall" ? "lg:items-end" : undefined} />
        ) : (
          <ProjectShapes id={project.id} colour={colour} className="absolute inset-0 bg-black/15" />
        )}
      </span>
      {project.is_featured ? (
        <span className={cn("absolute end-4 bottom-4 rounded-[10px] px-3 py-1 text-sm font-extrabold lg:end-6 lg:bottom-6 lg:px-4 lg:text-lg", colour === "yellow" ? "bg-[#101114] text-white" : "bg-[#f9ab00] text-[#101114]", !large && "lg:end-4 lg:bottom-4 lg:px-3 lg:text-sm")}>
          {getTranslation(lang, "projects.featured")}
        </span>
      ) : null}
    </Link>
  )
}
