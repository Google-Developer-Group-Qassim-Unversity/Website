import { ApiError } from '@/lib/api/errors'
import type { SubmitAttendanceFeedbackPayload } from '@/lib/api/types'

export const MAX_FEEDBACK_COMMENT_LENGTH = 2000

/**
 * A JWT is three dot-separated segments. Attendance links are long enough that
 * sharing them by hand truncates them, and a truncated token is unreadable -
 * catch it here so the student is told the link is incomplete, rather than
 * being shown a decoder error from the backend.
 */
export function isWellFormedToken(token: string): boolean {
  const parts = token.split('.')
  return parts.length === 3 && parts.every((part) => part.length > 0)
}

/**
 * Backend error codes -> translation keys. The backend's `detail` is English
 * and written for logs, so it is never rendered directly.
 */
const ERROR_MESSAGE_KEYS: Record<string, string> = {
  token_malformed: 'attendance.brokenLink',
  token_absent: 'attendance.noToken',
  token_expired: 'attendance.expired',
  token_not_yet_valid: 'attendance.notYetValid',
  token_event_mismatch: 'attendance.wrongEvent',
  token_bad_signature: 'attendance.tokenProblem',
  token_bad_algorithm: 'attendance.tokenProblem',
  token_missing_claim: 'attendance.tokenProblem',
  token_invalid: 'attendance.tokenProblem',
  event_not_published: 'attendance.eventNotPublished',
  outside_event_dates: 'attendance.outsideEventDates',
  not_registered: 'attendance.notRegistered',
  not_accepted: 'attendance.notAccepted',
}

export interface ClassifiedAttendanceError {
  status: 'already-checked-in' | 'error'
  messageKey: string
}

export function classifyAttendanceError(error: unknown): ClassifiedAttendanceError {
  if (error instanceof ApiError) {
    if (error.code === 'already_checked_in') {
      return { status: 'already-checked-in', messageKey: 'attendance.alreadyCheckedIn' }
    }

    const messageKey = error.code ? ERROR_MESSAGE_KEYS[error.code] : undefined
    if (messageKey) {
      return { status: 'error', messageKey }
    }

    if (error.status === 400) {
      return { status: 'error', messageKey: 'attendance.notEligible' }
    }
    if (error.status === 404) {
      return { status: 'error', messageKey: 'attendance.expired' }
    }
    if (error.status >= 500) {
      return { status: 'error', messageKey: 'attendance.serverError' }
    }
  }

  return { status: 'error', messageKey: 'attendance.connectionError' }
}

export type FeedbackValidationError = 'rating' | 'comment' | null

export function validateFeedbackInput(
  rating: number | null,
  comment: string,
): FeedbackValidationError {
  if (rating == null || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return 'rating'
  }
  if (comment.trim().length > MAX_FEEDBACK_COMMENT_LENGTH) {
    return 'comment'
  }
  return null
}

export function buildFeedbackPayload(
  rating: number,
  comment: string,
): SubmitAttendanceFeedbackPayload {
  const trimmed = comment.trim()
  return {
    rating,
    comment: trimmed.length > 0 ? trimmed : null,
  }
}

export function classifyFeedbackSubmitError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) return 'attendance.feedback.errorNotAttended'
    if (error.status === 422) return 'attendance.feedback.errorInvalid'
  }
  return 'attendance.feedback.errorGeneric'
}
