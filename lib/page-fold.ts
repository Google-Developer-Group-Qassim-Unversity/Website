/** The geometry of a page folding over. Pure, so it can be tested without a browser. */

export interface Point {
  x: number
  y: number
}

/** Which side of the spine a page lies on. */
export type Side = -1 | 1

/**
 * A straight fold, measured from the top of the spine. `normal` points from the
 * fold towards the corner that was lifted.
 */
export interface Fold {
  middle: Point
  normal: Point
  /** How far the lifted part reaches back from the fold. */
  depth: number
}

interface PageSize {
  width: number
  height: number
}

/** Paper does not stretch: keep the corner within reach of both ends of the spine. */
export function reachable(corner: Point, { width, height }: PageSize, fromBottom: boolean): Point {
  const near = { x: 0, y: fromBottom ? height : 0 }
  const far = { x: 0, y: fromBottom ? 0 : height }
  return within(within(corner, near, width), far, Math.hypot(width, height))
}

function within(point: Point, centre: Point, radius: number): Point {
  const distance = Math.hypot(point.x - centre.x, point.y - centre.y)
  if (distance <= radius) return point
  const scale = radius / distance
  return { x: centre.x + (point.x - centre.x) * scale, y: centre.y + (point.y - centre.y) * scale }
}

/** The fold that brings a page's corner from where it lies to `to`. Null while it is still flat. */
export function foldBetween(corner: Point, to: Point): Fold | null {
  const distance = Math.hypot(corner.x - to.x, corner.y - to.y)
  if (distance < 0.5) return null
  return {
    middle: { x: (corner.x + to.x) / 2, y: (corner.y + to.y) / 2 },
    normal: { x: (corner.x - to.x) / distance, y: (corner.y - to.y) / distance },
    depth: distance / 2,
  }
}

/** The same fold in a mirror held along the spine: where it falls on the back of the page. */
export function mirrored({ middle, normal, depth }: Fold): Fold {
  return { middle: { x: -middle.x, y: middle.y }, normal: { x: -normal.x, y: normal.y }, depth }
}

/** The part of a shape on one side of the fold: the lifted part, or the part still lying flat. */
export function cut(shape: Point[], { middle, normal }: Fold, lifted: boolean): Point[] {
  const sign = lifted ? 1 : -1
  const height = (p: Point) => sign * ((p.x - middle.x) * normal.x + (p.y - middle.y) * normal.y)
  return shape.flatMap((point, index) => {
    const next = shape[(index + 1) % shape.length]
    const a = height(point)
    const b = height(next)
    const kept = a >= 0 ? [point] : []
    if (a >= 0 !== b >= 0) {
      const t = a / (a - b)
      kept.push({ x: point.x + (next.x - point.x) * t, y: point.y + (next.y - point.y) * t })
    }
    return kept
  })
}

/**
 * Moves the back of the page from where it will lie once turned to where the
 * fold holds it now. As a CSS matrix, about the top of the spine.
 */
export function backTransform({ middle, normal: n }: Fold): [number, number, number, number, number, number] {
  const offset = 2 * (middle.x * n.x + middle.y * n.y)
  return [2 * n.x * n.x - 1, 2 * n.x * n.y, -2 * n.x * n.y, 1 - 2 * n.y * n.y, offset * n.x, offset * n.y]
}
