import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import { ApiError } from '../lib/api/errors'
import {
  MAX_FEEDBACK_COMMENT_LENGTH,
  buildFeedbackPayload,
  classifyAttendanceError,
  classifyFeedbackSubmitError,
  isWellFormedToken,
  validateFeedbackInput,
} from '../lib/attendance-feedback'

describe('attendance-feedback helpers', () => {
  it('accepts only three-segment JWT tokens', () => {
    assert.equal(isWellFormedToken('header.payload.sig'), true)
    assert.equal(isWellFormedToken('truncated.token'), false)
    assert.equal(isWellFormedToken('a..c'), false)
    assert.equal(isWellFormedToken(''), false)
  })

  it('treats already_checked_in as a non-fatal checked-in state so feedback stays available', () => {
    const err = new ApiError(400, 'Already checked in', undefined, 'already_checked_in')
    assert.deepEqual(classifyAttendanceError(err), {
      status: 'already-checked-in',
      messageKey: 'attendance.alreadyCheckedIn',
    })
  })

  it('maps backend attendance error codes and status fallbacks cleanly', () => {
    assert.deepEqual(
      classifyAttendanceError(new ApiError(400, 'Outside dates', undefined, 'outside_event_dates')),
      { status: 'error', messageKey: 'attendance.outsideEventDates' },
    )
    assert.deepEqual(
      classifyAttendanceError(new ApiError(400, 'Not registered', undefined, 'not_registered')),
      { status: 'error', messageKey: 'attendance.notRegistered' },
    )
    assert.deepEqual(
      classifyAttendanceError(new ApiError(400, 'Unknown 400')),
      { status: 'error', messageKey: 'attendance.notEligible' },
    )
    assert.deepEqual(
      classifyAttendanceError(new ApiError(500, 'Boom')),
      { status: 'error', messageKey: 'attendance.serverError' },
    )
    assert.deepEqual(
      classifyAttendanceError(new Error('offline')),
      { status: 'error', messageKey: 'attendance.connectionError' },
    )
  })

  it('validates rating range 1..5 and comment max length', () => {
    assert.equal(validateFeedbackInput(null, ''), 'rating')
    assert.equal(validateFeedbackInput(0, ''), 'rating')
    assert.equal(validateFeedbackInput(6, ''), 'rating')
    assert.equal(validateFeedbackInput(3.5, ''), 'rating')
    assert.equal(validateFeedbackInput(5, 'a'.repeat(MAX_FEEDBACK_COMMENT_LENGTH + 1)), 'comment')
    assert.equal(validateFeedbackInput(5, 'a'.repeat(MAX_FEEDBACK_COMMENT_LENGTH)), null)
    assert.equal(validateFeedbackInput(1, ''), null)
  })

  it('trims comments and sends null when empty', () => {
    assert.deepEqual(buildFeedbackPayload(4, '   '), { rating: 4, comment: null })
    assert.deepEqual(buildFeedbackPayload(5, '  Great session!  '), {
      rating: 5,
      comment: 'Great session!',
    })
  })

  it('maps feedback submission errors by HTTP status', () => {
    assert.equal(
      classifyFeedbackSubmitError(new ApiError(403, 'Not attended')),
      'attendance.feedback.errorNotAttended',
    )
    assert.equal(
      classifyFeedbackSubmitError(new ApiError(422, 'Validation error')),
      'attendance.feedback.errorInvalid',
    )
    assert.equal(
      classifyFeedbackSubmitError(new Error('Network failure')),
      'attendance.feedback.errorGeneric',
    )
  })
})
