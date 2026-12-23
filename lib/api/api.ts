/**
 * API Functions - Resource-specific fetchers
 *
 * These functions wrap the server API client with typed responses.
 * Use these in Server Components, Server Actions, and Route Handlers.
 *
 * For client components, use hooks from hooks/queries/* instead.
 */

import { publicServerApi } from './server'
import { filterDepartmentPoints } from '@/lib/department-points'
import type {
  ApiMembersPointsResponse,
  ApiMemberPointsHistory,
  ApiDepartmentsPointsResponse,
  ApiDepartmentPointsHistory,
  ApiEventsResponse,
  ApiSemestersResponse,
  ApiMagazine,
  PublicClubStructure,
} from './types'

// ============================================================
// SEMESTERS
// ============================================================

export function fetchSemesters(): Promise<ApiSemestersResponse> {
  return publicServerApi.get<ApiSemestersResponse>('/points/semesters', { tags: ['semesters'] })
}

// ============================================================
// MEMBERS
// ============================================================

export function fetchMembers(semester?: number): Promise<ApiMembersPointsResponse> {
  const params = new URLSearchParams()
  if (semester != null) params.set('semester', String(semester))
  const qs = params.toString()
  return publicServerApi.get<ApiMembersPointsResponse>(`/points/members/total${qs ? `?${qs}` : ''}`, { tags: ['members'] })
}

export function fetchMemberById(id: string, semester?: number): Promise<ApiMemberPointsHistory> {
  const params = new URLSearchParams()
  if (semester != null) params.set('semester', String(semester))
  const qs = params.toString()
  return publicServerApi.get<ApiMemberPointsHistory>(`/points/members/${id}${qs ? `?${qs}` : ''}`, { tags: ['members', `member-${id}`] })
}

// ============================================================
// DEPARTMENTS
// ============================================================

export function fetchDepartments(semester?: number): Promise<ApiDepartmentsPointsResponse> {
  const params = new URLSearchParams()
  if (semester != null) params.set('semester', String(semester))
  const qs = params.toString()
  return publicServerApi.get<ApiDepartmentsPointsResponse>(`/points/departments/total${qs ? `?${qs}` : ''}`, { tags: ['departments'] })
    .then(filterDepartmentPoints)
}

export function fetchDepartmentById(id: string, semester?: number): Promise<ApiDepartmentPointsHistory> {
  const params = new URLSearchParams()
  if (semester != null) params.set('semester', String(semester))
  const qs = params.toString()
  return publicServerApi.get<ApiDepartmentPointsHistory>(`/points/departments/${id}${qs ? `?${qs}` : ''}`, { tags: ['departments', `department-${id}`] })
}

/** The roster for a semester (Hijri code, e.g. 472); the current semester when omitted. */
export function fetchPublicClubStructure(semester?: number): Promise<PublicClubStructure> {
  const qs = semester != null ? `?semester=${semester}` : ''
  return publicServerApi.get<PublicClubStructure>(`/club-structure/public${qs}`, {
    revalidate: 0,
  })
}

// ============================================================
// EVENTS
// ============================================================

export function fetchEvents(semester?: number | null): Promise<ApiEventsResponse> {
  const params = new URLSearchParams()
  if (semester != null) params.set('semester', String(semester))
  const qs = params.toString()
  return publicServerApi.get<ApiEventsResponse>(`/events${qs ? `?${qs}` : ''}`, { tags: ['events'] })
}

// ============================================================
// MAGAZINES
// ============================================================

export function fetchMagazines(): Promise<ApiMagazine[]> {
  return publicServerApi.get<ApiMagazine[]>('/magazines', { tags: ['magazines'] })
}

export function fetchMagazineById(identifier: string): Promise<ApiMagazine> {
  return publicServerApi.get<ApiMagazine>(`/magazines/${encodeURIComponent(identifier)}`, {
    tags: ['magazines', `magazine-${identifier}`],
  })
}
