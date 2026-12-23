import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useApi } from '../use-api'
import { myAttendanceFeedbackKey } from '../queries/use-my-attendance-feedback'
import type {
  AttendanceFeedback,
  SubmitAttendanceFeedbackPayload,
} from '@/lib/api/types'

export function useSubmitAttendanceFeedback(eventId: number) {
  const api = useApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: SubmitAttendanceFeedbackPayload) =>
      api.put<AttendanceFeedback>(`/attendance/${eventId}/feedback`, payload),
    onSuccess: (saved) => {
      queryClient.setQueryData(myAttendanceFeedbackKey(eventId), saved)
    },
  })
}
