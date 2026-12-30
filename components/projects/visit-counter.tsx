"use client"

import { useEffect } from "react"
import { useApi } from "@/hooks/use-api"

/** Counts one visit to the gallery, or to a project, per browser session. A visit that isn't counted is no loss. */
export function VisitCounter({ projectId = null }: { projectId?: string | null }) {
  const api = useApi()
  useEffect(() => {
    const key = `project-visit:${projectId ?? "gallery"}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, "1")
    } catch {
      return
    }
    void api.post("/projects/visits", { project_id: projectId }).catch(() => {})
    // Once per page: `api` is a new object on every render.
  }, [projectId])
  return null
}
