"use client"

import * as React from "react"
import { AlertCircle, CheckCircle2, Eye, Loader2, Pencil, Star } from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { useSubmitAttendanceFeedback } from "@/hooks/mutations/use-submit-attendance-feedback"
import { useMyAttendanceFeedback } from "@/hooks/queries/use-my-attendance-feedback"
import {
  MAX_FEEDBACK_COMMENT_LENGTH,
  buildFeedbackPayload,
  classifyFeedbackSubmitError,
  validateFeedbackInput,
} from "@/lib/attendance-feedback"
import type {
  AttendanceFeedback,
  SubmitAttendanceFeedbackPayload,
} from "@/lib/api/types"

const RATINGS = [1, 2, 3, 4, 5] as const

interface AttendanceFeedbackCardViewProps {
  feedback: AttendanceFeedback | null
  isLoading: boolean
  isLoadError?: boolean
  onRetryLoad?: () => void
  isSubmitting: boolean
  submitErrorKey: string | null
  onSubmit: (payload: SubmitAttendanceFeedbackPayload) => Promise<void>
}

export function AttendanceFeedbackCardView({
  feedback,
  isLoading,
  isLoadError = false,
  onRetryLoad,
  isSubmitting,
  submitErrorKey,
  onSubmit,
}: AttendanceFeedbackCardViewProps) {
  const { t, i18n } = useTranslation()
  const rtl = i18n.language === "ar"

  const [isEditing, setIsEditing] = React.useState(false)
  const [rating, setRating] = React.useState<number | null>(feedback?.rating ?? null)
  const [hoveredRating, setHoveredRating] = React.useState<number | null>(null)
  const [comment, setComment] = React.useState(feedback?.comment ?? "")
  const [validationError, setValidationError] = React.useState<"rating" | "comment" | null>(null)
  const [justSaved, setJustSaved] = React.useState(false)
  const starButtonRefs = React.useRef<Array<HTMLButtonElement | null>>([])

  // Keep form synced when initial saved feedback arrives from GET /feedback/me.
  React.useEffect(() => {
    if (!feedback) return
    setRating(feedback.rating)
    setComment(feedback.comment ?? "")
  }, [feedback])

  const startEditing = () => {
    setRating(feedback?.rating ?? null)
    setComment(feedback?.comment ?? "")
    setValidationError(null)
    setJustSaved(false)
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setRating(feedback?.rating ?? null)
    setComment(feedback?.comment ?? "")
    setValidationError(null)
    setIsEditing(false)
  }

  const selectAndFocusStar = (nextValue: number) => {
    setRating(nextValue)
    setValidationError(null)
    starButtonRefs.current[nextValue - 1]?.focus()
  }

  const handleStarKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, value: number) => {
    const nextKey = rtl ? "ArrowLeft" : "ArrowRight"
    const prevKey = rtl ? "ArrowRight" : "ArrowLeft"
    if (e.key === nextKey || e.key === "ArrowUp") {
      e.preventDefault()
      selectAndFocusStar(Math.min(5, value + 1))
    } else if (e.key === prevKey || e.key === "ArrowDown") {
      e.preventDefault()
      selectAndFocusStar(Math.max(1, value - 1))
    } else if (e.key === "Home") {
      e.preventDefault()
      selectAndFocusStar(1)
    } else if (e.key === "End") {
      e.preventDefault()
      selectAndFocusStar(5)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const error = validateFeedbackInput(rating, comment)
    if (error) {
      setValidationError(error)
      return
    }
    setValidationError(null)
    try {
      await onSubmit(buildFeedbackPayload(rating as number, comment))
      setIsEditing(false)
      setJustSaved(true)
    } catch {
      // Error message is driven by `submitErrorKey` from the mutation state.
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            {RATINGS.map((n) => (
              <Skeleton key={n} className="size-11 rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-24 w-full rounded-md" />
        </CardContent>
      </Card>
    )
  }

  if (isLoadError) {
    return (
      <Card>
        <CardContent className="pt-6">
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
              <span>{t("attendance.feedback.loadError")}</span>
              {onRetryLoad ? (
                <Button type="button" variant="outline" size="sm" onClick={onRetryLoad}>
                  {t("attendance.feedback.retry")}
                </Button>
              ) : null}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  if (feedback && !isEditing) {
    return (
      <Card>
        <CardHeader className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CheckCircle2 className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <span>
                {justSaved
                  ? t("attendance.feedback.savedTitle")
                  : t("attendance.feedback.alreadySubmittedTitle")}
              </span>
            </CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={startEditing}>
              <Pencil className="size-3.5 me-1.5" />
              {t("attendance.feedback.edit")}
            </Button>
          </div>
          <CardDescription>
            {justSaved
              ? t("attendance.feedback.savedDescription")
              : t("attendance.feedback.alreadySubmittedDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div
            role="img"
            className="flex items-center gap-2"
            aria-label={t("attendance.feedback.ratingSummary", { rating: feedback.rating })}
          >
            <div className="flex items-center gap-1" aria-hidden="true">
              {RATINGS.map((n) => (
                <Star
                  key={n}
                  className={`size-5 ${
                    n <= feedback.rating
                      ? "fill-primary text-primary"
                      : "text-muted-foreground/35"
                  }`}
                />
              ))}
            </div>
            <bdi dir="ltr" className="text-sm font-medium tabular-nums">
              {feedback.rating} / 5
            </bdi>
            <span className="text-xs text-muted-foreground">
              {t(`attendance.feedback.ratingLabels.${feedback.rating}`)}
            </span>
          </div>

          {feedback.comment ? (
            <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm leading-relaxed whitespace-pre-wrap break-words">
              <bdi>{feedback.comment}</bdi>
            </div>
          ) : null}
        </CardContent>
      </Card>
    )
  }

  const activeRating = hoveredRating ?? rating ?? 0
  const displayedLabelRating = hoveredRating ?? rating

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <CardHeader className="space-y-1.5">
          <CardTitle className="text-lg">
            {feedback
              ? t("attendance.feedback.editTitle")
              : t("attendance.feedback.title")}
          </CardTitle>
          <CardDescription>{t("attendance.feedback.subtitle")}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label id="attendance-rating-label">
              {t("attendance.feedback.ratingLabel")}
            </Label>
            <div
              role="radiogroup"
              aria-labelledby="attendance-rating-label"
              className="flex flex-wrap items-center gap-2"
              onMouseLeave={() => setHoveredRating(null)}
            >
              {RATINGS.map((value) => {
                const selected = rating === value
                const filled = value <= activeRating
                const tabbable = rating === value || (rating == null && value === 1)
                return (
                  <button
                    key={value}
                    ref={(el) => {
                      starButtonRefs.current[value - 1] = el
                    }}
                    type="button"
                    role="radio"
                    tabIndex={tabbable ? 0 : -1}
                    aria-checked={selected}
                    aria-label={t("attendance.feedback.starOption", {
                      count: value,
                      label: t(`attendance.feedback.ratingLabels.${value}`),
                    })}
                    disabled={isSubmitting}
                    onClick={() => {
                      setRating(value)
                      setValidationError(null)
                    }}
                    onMouseEnter={() => setHoveredRating(value)}
                    onKeyDown={(e) => handleStarKeyDown(e, value)}
                    className={`flex size-11 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${
                      selected
                        ? "border-primary bg-primary/10"
                        : "border-input bg-background hover:bg-accent"
                    }`}
                  >
                    <Star
                      className={`size-5 transition-colors ${
                        filled
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/45"
                      }`}
                    />
                  </button>
                )
              })}
            </div>
            <p className="min-h-5 text-xs text-muted-foreground">
              {displayedLabelRating ? (
                <>
                  <bdi dir="ltr" className="tabular-nums">
                    {displayedLabelRating} / 5
                  </bdi>
                  {" · "}
                  {t(`attendance.feedback.ratingLabels.${displayedLabelRating}`)}
                </>
              ) : (
                t("attendance.feedback.ratingHint")
              )}
            </p>
            {validationError === "rating" ? (
              <p className="text-xs text-destructive" role="alert">
                {t("attendance.feedback.validationRating")}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="attendance-feedback-comment">
                {t("attendance.feedback.commentLabel")}
              </Label>
              <bdi dir="ltr" className="text-xs text-muted-foreground tabular-nums">
                {comment.length} / {MAX_FEEDBACK_COMMENT_LENGTH}
              </bdi>
            </div>
            <textarea
              id="attendance-feedback-comment"
              value={comment}
              onChange={(e) => {
                setComment(e.target.value)
                if (validationError === "comment") setValidationError(null)
              }}
              maxLength={MAX_FEEDBACK_COMMENT_LENGTH}
              rows={3}
              disabled={isSubmitting}
              placeholder={t("attendance.feedback.commentPlaceholder")}
              aria-invalid={validationError === "comment"}
              className="flex min-h-24 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            />
            {validationError === "comment" ? (
              <p className="text-xs text-destructive" role="alert">
                {t("attendance.feedback.validationComment")}
              </p>
            ) : null}
          </div>

          <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-xs text-muted-foreground">
            <Eye className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{t("attendance.feedback.visibilityNotice")}</span>
          </div>

          {submitErrorKey ? (
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertDescription>{t(submitErrorKey)}</AlertDescription>
            </Alert>
          ) : null}
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-end gap-2">
          {feedback ? (
            <Button
              type="button"
              variant="outline"
              onClick={cancelEditing}
              disabled={isSubmitting}
            >
              {t("attendance.feedback.cancel")}
            </Button>
          ) : null}
          <Button type="submit" disabled={isSubmitting || rating == null}>
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 me-2 animate-spin" />
                {t("attendance.feedback.submitting")}
              </>
            ) : feedback ? (
              t("attendance.feedback.update")
            ) : (
              t("attendance.feedback.submit")
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

export function AttendanceFeedbackCard({ eventId }: { eventId: number }) {
  const feedbackQuery = useMyAttendanceFeedback(eventId, true)
  const submitMutation = useSubmitAttendanceFeedback(eventId)

  const submitErrorKey = submitMutation.isError
    ? classifyFeedbackSubmitError(submitMutation.error)
    : null

  return (
    <AttendanceFeedbackCardView
      feedback={feedbackQuery.data ?? null}
      isLoading={feedbackQuery.isPending}
      isLoadError={feedbackQuery.isLoadingError}
      onRetryLoad={() => void feedbackQuery.refetch()}
      isSubmitting={submitMutation.isPending}
      submitErrorKey={submitErrorKey}
      onSubmit={async (payload) => {
        await submitMutation.mutateAsync(payload)
      }}
    />
  )
}
