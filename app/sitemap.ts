import type { MetadataRoute } from "next"
import { config } from "@/lib/config"
import { fetchEvents, fetchMembers, fetchDepartments, fetchMagazines, fetchProjects } from "@/lib/api/api"
import type { ApiProjectCard } from "@/lib/api/types"
import { isPublicEventLocation } from "@/lib/event-utils"
import { projectsEnabled } from "@/lib/projects-switch"

const baseUrl = config.thisAppUrl

const staticRoutes: MetadataRoute.Sitemap = [
  { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1 },
  { url: `${baseUrl}/events`, changeFrequency: "daily", priority: 0.9 },
  { url: `${baseUrl}/leaderboard`, changeFrequency: "daily", priority: 0.8 },
  { url: `${baseUrl}/leaderboard?tab=departments`, changeFrequency: "daily", priority: 0.8 },
  { url: `${baseUrl}/magazines`, changeFrequency: "weekly", priority: 0.7 },
  { url: `${baseUrl}/club-structure`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${baseUrl}/how`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${baseUrl}/stats`, changeFrequency: "monthly", priority: 0.5 },
  { url: `${baseUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
  { url: `${baseUrl}/terms`, changeFrequency: "yearly", priority: 0.3 },
  { url: `${baseUrl}/support`, changeFrequency: "yearly", priority: 0.3 },
]

/** The gallery comes in pages of at most 60. */
async function fetchAllProjects(): Promise<ApiProjectCard[]> {
  const first = await fetchProjects({ page_size: 60 })
  const rest = await Promise.all(
    Array.from({ length: Math.max(first.meta.total_pages - 1, 0) }, (_, index) => fetchProjects({ page_size: 60, page: index + 2 })),
  )
  return [first, ...rest].flatMap((page) => page.items)
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await projectsEnabled()
  const [eventsResult, membersResult, departmentsResult, magazinesResult, projectsResult] = await Promise.allSettled([
    fetchEvents(),
    fetchMembers(),
    fetchDepartments(),
    fetchMagazines(),
    projects ? fetchAllProjects() : [],
  ])

  const eventRoutes: MetadataRoute.Sitemap =
    eventsResult.status === "fulfilled"
      ? eventsResult.value
          .filter((e) => e.status === "published" && isPublicEventLocation(e.location_type))
          .map((e) => ({
            url: `${baseUrl}/events/${e.id}`,
            lastModified: e.created_at ?? undefined,
            changeFrequency: "weekly",
            priority: 0.6,
          }))
      : []

  const memberRoutes: MetadataRoute.Sitemap =
    membersResult.status === "fulfilled"
      ? membersResult.value.map((m) => ({
          url: `${baseUrl}/members/${m.member_id}`,
          changeFrequency: "weekly",
          priority: 0.4,
        }))
      : []

  const departmentRoutes: MetadataRoute.Sitemap =
    departmentsResult.status === "fulfilled"
      ? [
          ...departmentsResult.value.administrative,
          ...departmentsResult.value.practical,
        ].map((d) => ({
          url: `${baseUrl}/departments/${d.department_id}`,
          changeFrequency: "weekly",
          priority: 0.5,
        }))
      : []

  const magazineRoutes: MetadataRoute.Sitemap =
    magazinesResult.status === "fulfilled"
      ? magazinesResult.value.map((m) => ({
          url: `${baseUrl}/magazines/${m.slug}`,
          lastModified: m.publish_date,
          changeFrequency: "yearly",
          priority: 0.4,
        }))
      : []

  const projectRoutes: MetadataRoute.Sitemap =
    projectsResult.status === "fulfilled"
      ? projectsResult.value.map((project) => ({
          url: `${baseUrl}/projects/${project.id}`,
          lastModified: project.published_at ?? undefined,
          changeFrequency: "monthly",
          priority: 0.5,
        }))
      : []

  return [
    ...staticRoutes,
    ...eventRoutes,
    ...memberRoutes,
    ...departmentRoutes,
    ...magazineRoutes,
    ...(projects ? [{ url: `${baseUrl}/projects`, changeFrequency: "daily" as const, priority: 0.8 }] : []),
    ...projectRoutes,
  ]
}
