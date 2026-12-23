import { useQuery } from '@tanstack/react-query'
import { useApi } from '../use-api'
import { NotFoundError } from '@/lib/api/errors'
import type { AttendanceFeedback } from '@/lib/api/types'

export const myAttendanceFeedbackKey = (eventId: number) =>
  ['attendance-feedback', 'me', eventId] as const

export function useMyAttendanceFeedback(eventId: number, enabled: boolean) {
  const api = useApi()
  const validEventId = Number.isInteger(eventId) && eventId > 0

  return useQuery<AttendanceFeedback | null>({
    queryKey: myAttendanceFeedbackKey(eventId),
    queryFn: async () => {
      try {
        return await api.get<AttendanceFeedback>(`/attendance/${eventId}/feedback/me`, {
          revalidate: false,
        })
      } catch (error) {
        if (error instanceof NotFoundError) {
          return null
        }
        throw error
      }
    },
    enabled: enabled && validEventId,
    retry: false,
  })
}
