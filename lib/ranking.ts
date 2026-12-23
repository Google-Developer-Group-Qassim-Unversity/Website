/** Gives each row its place. Equal points share a place, and the next one skips: 1, 2, 2, 4. */
export function withPlaces<T>(rows: T[], points: (row: T) => number): (T & { place: number })[] {
  const sorted = [...rows].sort((a, b) => points(b) - points(a))
  let place = 0
  return sorted.map((row, index) => {
    if (index === 0 || points(row) !== points(sorted[index - 1])) place = index + 1
    return { ...row, place }
  })
}
