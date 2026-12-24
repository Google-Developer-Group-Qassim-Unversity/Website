import { ApiError, NetworkError } from '@/lib/api/errors'
import { resources } from '@/lib/translations'

/** The message for a project request that failed. The API's own text is English and written for logs. */
export function projectErrorKey(error: unknown): string {
  if (error instanceof NetworkError) return 'projects.error.network'
  const key = error instanceof ApiError && error.code ? `projects.error.${error.code}` : ''
  return key in resources.en.translation ? key : 'projects.error.generic'
}
