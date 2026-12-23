/** Gives each row its place. Equal points share a place, and the next one skips: 1, 2, 2, 4. */
export function withPlaces<T>(rows: T[], points: (row: T) => number): (T & { place: number })[] {
  const sorted = [...rows].sort((a, b) => points(b) - points(a))
  let place = 0
  return sorted.map((row, index) => {
    if (index === 0 || points(row) !== points(sorted[index - 1])) place = index + 1
    return { ...row, place }
  })
}

/** The signed-in member's own row: by student number when they have one, by name otherwise. */
export function findMember<T extends { name: string; uniId?: string | null }>(rows: T[], { uniId, name }: { uniId?: string; name?: string }): T | undefined {
  const id = String(uniId ?? "").trim()
  const lowerName = name?.trim().toLowerCase()
  return (
    (id ? rows.find((row) => String(row.uniId ?? "").trim() === id) : undefined) ??
    (lowerName ? rows.find((row) => row.name.trim().toLowerCase() === lowerName) : undefined)
  )
}

/** Every word of the search has to be somewhere in the name. */
export function matchesName(name: string, query: string): boolean {
  const lowerName = name.toLowerCase()
  return query.toLowerCase().split(/\s+/).every((word) => lowerName.includes(word))
}
