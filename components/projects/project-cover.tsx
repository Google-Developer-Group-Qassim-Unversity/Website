import Image from "next/image"
import type { ApiProjectImage } from "@/lib/api/types"
import { projectSeed, type ProjectColour } from "@/lib/projects"
import { cn } from "@/lib/utils"

/** The poster grounds. They stay the same in the dark, like a printed poster would. */
export const POSTER: Record<ProjectColour, { ground: string; hex: string }> = {
  green: { ground: "bg-[#188038] text-white", hex: "#188038" },
  blue: { ground: "bg-[#1967d2] text-white", hex: "#1967d2" },
  yellow: { ground: "bg-[#f9ab00] text-[#101114]", hex: "#f9ab00" },
  red: { ground: "bg-[#c5221f] text-white", hex: "#c5221f" },
}

const SHAPE_COLOURS: Record<ProjectColour, [string, string, string]> = {
  green: ["#ffffff", "#f9ab00", "#101114"],
  blue: ["#f9ab00", "#ffffff", "#ea4335"],
  yellow: ["#101114", "#ea4335", "#ffffff"],
  red: ["#ffffff", "#f9ab00", "#101114"],
}

/** Three flat shapes, for a project with no picture. */
export function ProjectShapes({ id, colour, className }: { id: string; colour: ProjectColour; className?: string }) {
  const [a, b, c] = SHAPE_COLOURS[colour]
  const shapes = [
    <g key="0">
      <circle cx="300" cy="80" r="130" fill={a} />
      <path d="M0 300V120A180 180 0 0 1 180 300z" fill={b} />
      <rect x="232" y="214" width="168" height="56" rx="28" fill={c} />
    </g>,
    <g key="1">
      <rect x="40" y="-40" width="90" height="260" rx="45" fill={a} />
      <rect x="156" y="70" width="90" height="270" rx="45" fill={b} />
      <circle cx="335" cy="110" r="62" fill={c} />
    </g>,
    <g key="2">
      <path d="M200 300A100 100 0 0 1 400 300z" fill={a} />
      <path d="M200 200A100 100 0 0 1 400 200z" fill={b} />
      <path d="M0 0H150V150A150 150 0 0 1 0 0z" fill={c} />
      <circle cx="75" cy="230" r="38" fill={a} />
    </g>,
    <g key="3">
      <circle cx="130" cy="160" r="112" fill={a} />
      <circle cx="130" cy="160" r="54" fill={POSTER[colour].hex} />
      <path d="M260 0H400V140A140 140 0 0 1 260 0z" fill={b} />
      <rect x="286" y="196" width="76" height="76" fill={c} />
    </g>,
  ]
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={cn("size-full", className)}>
      {shapes[(projectSeed(id) >>> 3) % shapes.length]}
    </svg>
  )
}

/** A picture shown whole, as big as its box lets it be, with its own corners rounded. */
export function WholePicture({ image, sizes, priority, className }: { image: ApiProjectImage; sizes: string; priority?: boolean; className?: string }) {
  const ratio = image.width / image.height
  return (
    <span className={cn("grid size-full place-items-center [container-type:size]", className)}>
      <Image
        src={image.url}
        alt=""
        width={image.width}
        height={image.height}
        sizes={sizes}
        priority={priority}
        className="h-auto max-w-none rounded-[14px]"
        style={{ width: `min(100cqw, ${100 * ratio}cqh)`, aspectRatio: ratio }}
      />
    </span>
  )
}
