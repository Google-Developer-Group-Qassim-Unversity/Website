"use client"

import { createContext, useContext } from "react"

const ProjectsEnabled = createContext(false)

/** Hands the server's answer to client components with the page itself, so nothing about projects flashes in or out. */
export function ProjectsProvider({ enabled, children }: { enabled: boolean; children: React.ReactNode }) {
  return <ProjectsEnabled.Provider value={enabled}>{children}</ProjectsEnabled.Provider>
}

/** Whether to mention projects at all. Server components ask `projectsEnabled()` (lib/projects-switch.ts). */
export const useProjectsEnabled = () => useContext(ProjectsEnabled)
