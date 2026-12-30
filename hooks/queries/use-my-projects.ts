import { useAuth } from '@clerk/nextjs'
import { useQuery } from '@tanstack/react-query'
import type { ApiOwnProject, ApiProjectEvent } from '@/lib/api/types'
import { useApi } from '../use-api'

/** Every project the signed-in member owns, published or not. */
export function useMyProjects() {
  const { isSignedIn } = useAuth()
  const api = useApi()
  return useQuery({
    queryKey: ['projects', 'mine'],
    queryFn: () => api.get<ApiOwnProject[]>('/projects/mine'),
    enabled: !!isSignedIn,
  })
}

/** One of them, with the write-up as they wrote it and the reason if it was sent back. */
export function useMyProject(id: string, enabled = true) {
  const { isSignedIn } = useAuth()
  const api = useApi()
  return useQuery({
    queryKey: ['projects', 'mine', id],
    queryFn: () => api.get<ApiOwnProject>(`/projects/mine/${id}`),
    enabled: !!isSignedIn && enabled,
    // A form is filled from this. A refetch must not come in under it.
    refetchOnWindowFocus: false,
  })
}

/** The courses they can still add a project from, latest first. */
export function useProjectEvents() {
  const { isSignedIn } = useAuth()
  const api = useApi()
  return useQuery({
    queryKey: ['projects', 'events'],
    queryFn: () => api.get<ApiProjectEvent[]>('/projects/events'),
    enabled: !!isSignedIn,
  })
}
