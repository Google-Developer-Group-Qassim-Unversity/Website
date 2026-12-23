import type { MetadataRoute } from "next"
import { config } from "@/lib/config"
import { fetchEvents, fetchMembers, fetchDepartments, fetchMagazines } from "@/lib/api/api"
import { isPublicEventLocation } from "@/lib/event-utils"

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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [eventsResult, membersResult, departmentsResult, magazinesResult] = await Promise.allSettled([
    fetchEvents(),
    fetchMembers(),
    fetchDepartments(),
    fetchMagazines(),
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

  return [
    ...staticRoutes,
    ...eventRoutes,
    ...memberRoutes,
    ...departmentRoutes,
    ...magazineRoutes,
  ]
}
