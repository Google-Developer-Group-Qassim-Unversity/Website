"use client"

import Link from "next/link"
import { useAuth } from "@clerk/nextjs"
import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { useProjectsEnabled } from "@/components/providers/projects-provider"
import { ProjectStatus } from "@/components/projects/project-status"
import { useCurrentUrl } from "@/hooks/use-current-url"
import { useApi } from "@/hooks/use-api"
import type { ApiProjectEligibility } from "@/lib/api/types"
import { withRedirectParam } from "@/lib/redirect-config"
import type { Language } from "@/lib/translations"

/** On a course that takes projects: add yours, or see where it stands. Nothing for someone who wasn't registered. */
export function ProjectInvite({ eventId }: { eventId: number }) {
  const { t, i18n } = useTranslation()
  const { isLoaded, isSignedIn } = useAuth()
  const api = useApi()
  const projects = useProjectsEnabled()
  const currentUrl = useCurrentUrl()
  const { data } = useQuery({
    queryKey: ["projects", "eligibility", eventId, !!isSignedIn],
    queryFn: () => api.get<ApiProjectEligibility>(`/projects/events/${eventId}/eligibility`),
    enabled: projects && isLoaded,
  })
  if (!projects) return null

  if (data?.state === "has_project" && data.project_id && data.project_status) {
    return (
      <Line text={t("projects.event.yours")} href={`/projects/${data.project_id}`} link={t("projects.event.open")}>
        <ProjectStatus project={{ status: data.project_status }} lang={i18n.language as Language} />
      </Line>
    )
  }
  if (data?.state === "open") {
    return <Line text={t("projects.event.openTitle")} href={`/projects/new?event=${eventId}`} link={t("projects.event.add")} />
  }
  if (data?.state === "sign_in") {
    return <Line text={t("projects.event.openTitle")} href={withRedirectParam("/sign-in", currentUrl)} link={t("projects.event.signIn")} />
  }
  return null
}

/** One quiet line: few visitors have a project to add, so it stays under what the rest came for. */
function Line({ text, href, link, children }: { text: string; href: string; link: string; children?: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-2 text-sm text-ink-3">
      <span>{text}</span>
      {children}
      <Link href={href} className="inline-flex min-h-11 items-center font-bold text-blue-ink underline-offset-4 hover:underline">{link}</Link>
    </div>
  )
}
