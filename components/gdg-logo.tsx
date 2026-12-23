import Image from "next/image"

/** public/gdg.png is 362×200. */
const LOGO_RATIO = 362 / 200

/** The GDG chevrons. Decorative wherever the club's name is next to it, so `alt` is empty by default. */
export function GdgLogo({ height = 26, alt = "", priority, className }: { height?: number; alt?: string; priority?: boolean; className?: string }) {
  return (
    <Image src="/gdg.png" alt={alt} width={Math.round(height * LOGO_RATIO)} height={height} priority={priority} className={className} />
  )
}
