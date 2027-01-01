import { config } from "@/lib/config"

/**
 * Whether the club has a project gallery, as Admin's settings say. A switch that can't be read counts as off.
 * For server code and the middleware. Client components ask `useProjectsEnabled()`.
 */
export async function projectsEnabled(): Promise<boolean> {
  try {
    const response = await fetch(`${config.backendApiUrl}/project-gallery`, {
      next: { revalidate: 30, tags: ["projects"] },
      // The layout waits for this, so a slow answer must not hold up every page.
      signal: AbortSignal.timeout(3000),
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return ((await response.json()) as { enabled?: unknown }).enabled === true
  } catch (error) {
    console.error("[Projects switch] Could not read it, so projects are hidden:", error)
    return false
  }
}
