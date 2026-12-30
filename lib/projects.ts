import type { ApiProjectCard } from '@/lib/api/types'

/** How a tile sits on the wall: columns by rows on a desktop's four columns, then on a phone's two. */
export type TileSize = 'solo' | 'big' | 'tall' | 'wide' | 'small'

export const TILE_SPAN: Record<TileSize, { desktop: [number, number]; phone: [number, number] }> = {
  solo: { desktop: [4, 2], phone: [2, 2] },
  big: { desktop: [2, 2], phone: [2, 2] },
  tall: { desktop: [1, 2], phone: [2, 1] },
  wide: { desktop: [2, 1], phone: [2, 1] },
  small: { desktop: [1, 1], phone: [1, 1] },
}

const SMALL_WALLS: TileSize[][] = [
  [],
  ['solo'],
  ['big', 'big'],
  ['big', 'tall', 'tall'],
  ['big', 'wide', 'small', 'small'],
  ['big', 'small', 'small', 'small', 'small'],
  ['big', 'tall', 'small', 'small', 'wide', 'wide'],
]

/**
 * The size of each tile for a wall of `count` projects. Every wall fills its
 * rows, on a desktop and on a phone, so no project is ever left alone on the
 * last one. The first tile is the big one: featured projects come first.
 */
export function wallLayout(count: number): TileSize[] {
  if (count < SMALL_WALLS.length) return SMALL_WALLS[count]
  const sizes: TileSize[] = ['big', 'tall', 'small', 'small']
  for (let row = 0; sizes.length < count; row++) {
    const left = count - sizes.length
    if (left === 2) sizes.push('wide', 'wide')
    else if (left === 4) sizes.push('small', 'small', 'small', 'small')
    else sizes.push(...(row % 2 ? (['wide', 'small', 'small'] as const) : (['small', 'small', 'wide'] as const)))
  }
  return sizes
}

/** Flat posters in Google's colours. White text on them passes AA, and yellow takes dark text. */
export const PROJECT_COLOURS = ['green', 'blue', 'yellow', 'red'] as const
export type ProjectColour = (typeof PROJECT_COLOURS)[number]

/** Any number from a project's id that stays the same. */
export function projectSeed(id: string): number {
  let seed = 0
  for (const character of id) seed = (seed * 31 + character.charCodeAt(0)) >>> 0
  return seed
}

export const projectColour = (id: string): ProjectColour => PROJECT_COLOURS[projectSeed(id) % 4]

/** Which tiles touch on a grid, filled the way CSS `grid-auto-flow: dense` fills it. */
function touching(sizes: TileSize[], screen: 'desktop' | 'phone'): Set<number>[] {
  const columns = screen === 'desktop' ? 4 : 2
  const cells = new Map<string, number>()
  const at = (row: number, column: number) => cells.get(`${row}:${column}`)
  sizes.forEach((size, tile) => {
    const [width, height] = TILE_SPAN[size][screen]
    for (let cell = 0; ; cell++) {
      const row = Math.floor(cell / columns)
      const column = cell % columns
      if (column + width > columns) continue
      const spots = Array.from({ length: width * height }, (_, i) => [row + Math.floor(i / width), column + (i % width)] as const)
      if (spots.some(([r, c]) => at(r, c) !== undefined)) continue
      for (const [r, c] of spots) cells.set(`${r}:${c}`, tile)
      return
    }
  })
  const neighbours = sizes.map(() => new Set<number>())
  for (const [key, tile] of cells) {
    const [row, column] = key.split(':').map(Number)
    for (const other of [at(row + 1, column), at(row, column + 1)]) {
      if (other === undefined || other === tile) continue
      neighbours[tile].add(other)
      neighbours[other].add(tile)
    }
  }
  return neighbours
}

/** A colour for each tile, its project's own when no tile beside it has that one already. */
export function wallColours(ids: string[], sizes: TileSize[]): ProjectColour[] {
  const desktop = touching(sizes, 'desktop')
  const phone = touching(sizes, 'phone')
  const colours: ProjectColour[] = []
  ids.forEach((id, tile) => {
    const own = PROJECT_COLOURS.indexOf(projectColour(id))
    const choices = [0, 1, 2, 3].map((step) => PROJECT_COLOURS[(own + step) % 4])
    // Four colours can run out where a desktop's and a phone's neighbours differ. The desktop's count for more.
    const clashes = (colour: ProjectColour) =>
      colours.reduce((sum, used, other) => sum + (used === colour ? (desktop[tile].has(other) ? 10 : 0) + (phone[tile].has(other) ? 1 : 0) : 0), 0)
    colours.push(choices.reduce((best, colour) => (clashes(colour) < clashes(best) ? colour : best)))
  })
  return colours
}

/** The type gets smaller as the name gets longer: 0 for a word or two, up to 3. */
export function nameStep(name: string): 0 | 1 | 2 | 3 {
  const length = [...name].length
  return length <= 14 ? 0 : length <= 26 ? 1 : length <= 48 ? 2 : 3
}

export const makers = (project: Pick<ApiProjectCard, 'owner' | 'teammates'>) => [project.owner, ...project.teammates]

/** The gallery's address with these filters. Anything empty is left out, and so is page 1. */
export function galleryHref(filters: GalleryFilters): string {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  for (const key of ['event', 'department', 'year'] as const) {
    if (filters[key] != null) params.set(key, String(filters[key]))
  }
  if (filters.page && filters.page > 1) params.set('page', String(filters.page))
  const query = params.toString()
  return `/projects${query ? `?${query}` : ''}`
}

export interface GalleryFilters {
  q?: string
  event?: number
  department?: number
  year?: number
  page?: number
}

type SearchParams = Record<string, string | string[] | undefined>

/** The filters in an address, without anything that isn't one. */
export function readGalleryFilters(params: SearchParams): GalleryFilters {
  const number = (key: string) => {
    const value = Number(params[key])
    return Number.isInteger(value) && value > 0 ? value : undefined
  }
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : ''
  const year = number('year')
  return {
    q: q || undefined,
    event: number('event'),
    department: number('department'),
    year: year && year >= 2000 && year <= 2100 ? year : undefined,
    page: number('page'),
  }
}
