/**
 * Resolves a `?semester=` query parameter against the listed public semesters.
 * Missing or unknown values fall back to `currentSemester`. `querySemester` is
 * omitted when viewing the current semester so URLs and React Query cache keys
 * stay canonical.
 */
export function resolveSemesterParam(
  raw: string | string[] | undefined,
  currentSemester: number,
  availableSemesters: number[],
): { semester: number; querySemester: number | undefined } {
  const value = Array.isArray(raw) ? raw[0] : raw
  const parsed = value ? Number(value) : NaN
  const semester =
    Number.isInteger(parsed) && availableSemesters.includes(parsed)
      ? parsed
      : currentSemester
  return {
    semester,
    querySemester: semester === currentSemester ? undefined : semester,
  }
}

export function withSemesterHref(path: string, querySemester?: number): string {
  if (querySemester == null) return path
  return `${path}${path.includes("?") ? "&" : "?"}semester=${querySemester}`
}
