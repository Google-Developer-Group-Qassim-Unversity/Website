"use client"

import Link from "next/link"
import { useAuth } from "@clerk/nextjs"
import { useQuery } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { ProjectStatus } from "@/components/projects/project-status"
import { Button } from "@/components/ui/button"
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
  const currentUrl = useCurrentUrl()
  const { data } = useQuery({
    queryKey: ["projects", "eligibility", eventId, !!isSignedIn],
    queryFn: () => api.get<ApiProjectEligibility>(`/projects/events/${eventId}/eligibility`),
    enabled: isLoaded,
  })

  if (data?.state === "has_project" && data.project_id && data.project_status) {
    return (
      <Card title={t("projects.event.yours")} text={<ProjectStatus project={{ status: data.project_status }} lang={i18n.language as Language} />}>
        <Button asChild variant="outline"><Link href={`/projects/${data.project_id}`}>{t("projects.event.open")}</Link></Button>
      </Card>
    )
  }
  if (data?.state === "open") {
    return (
      <Card title={t("projects.event.openTitle")} text={t("projects.event.openText")}>
        <Button asChild><Link href={`/projects/new?event=${eventId}`}>{t("projects.add")}</Link></Button>
      </Card>
    )
  }
  if (data?.state === "sign_in") {
    return (
      <Card title={t("projects.event.openTitle")} text={t("projects.event.signInText")}>
        <Button asChild variant="outline"><Link href={withRedirectParam("/sign-in", currentUrl)}>{t("projects.event.signIn")}</Link></Button>
      </Card>
    )
  }
  return null
}

function Card({ title, text, children }: { title: string; text: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl bg-card px-5 py-4 shadow-card md:mb-6">
      <div className="min-w-0 flex-1 basis-48">
        <h2 className="text-lg leading-7 font-extrabold">{title}</h2>
        <div className="text-[15px] leading-6">{text}</div>
      </div>
      {children}
    </div>
  )
}
