"use client"

import Link from "next/link"
import { useSearchParams, useParams } from "next/navigation"
import { useEffect, useRef, useState, Suspense } from "react"
import { useAuth } from "@clerk/nextjs"
import {
  AlertTriangle,
  Award,
  CalendarDays,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"

import { AttendanceFeedbackCard } from "@/components/attendance/attendance-feedback-card"
import { AuthRequiredDialog } from "@/components/auth-required-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useMarkAttendance } from "@/hooks/mutations/use-mark-attendance"
import { useEvents } from "@/hooks/queries/use-events"
import {
  classifyAttendanceError,
  isWellFormedToken,
} from "@/lib/attendance-feedback"

type AttendanceStatus =
  | "loading"
  | "success"
  | "already-checked-in"
  | "error"
  | "missing-token"
  | "broken-token"
  | "auth-required"
  | "idle"

interface AttendanceResult {
  status: AttendanceStatus
  message: string
}

function AttendanceContent() {
  const { t, i18n } = useTranslation()
  const rtl = i18n.language === "ar"
  const searchParams = useSearchParams()
  const params = useParams()
  const { isSignedIn, isLoaded } = useAuth()
  const [showAuthDialog, setShowAuthDialog] = useState(false)
  const submittedKeyRef = useRef<string | null>(null)

  const token = searchParams.get("token")
  const eventId = Number(params.id)
  const validEventId = Number.isInteger(eventId) && eventId > 0

  const markAttendance = useMarkAttendance()
  const { mutate: submitAttendance } = markAttendance
  const { data: events } = useEvents()
  const event = validEventId ? events?.find((item) => item.id === eventId) : undefined

  const getResultFromMutation = (): AttendanceResult => {
    if (!validEventId) {
      return { status: "error", message: t("attendance.wrongEvent") }
    }

    if (!token) {
      return { status: "missing-token", message: t("attendance.noToken") }
    }

    if (!isWellFormedToken(token)) {
      return { status: "broken-token", message: t("attendance.brokenLink") }
    }

    if (!isLoaded) {
      return { status: "loading", message: t("attendance.markingAttendance") }
    }

    if (!isSignedIn) {
      return { status: "auth-required", message: t("attendance.pleaseSignIn") }
    }

    if (markAttendance.isPending) {
      return { status: "loading", message: t("attendance.markingAttendance") }
    }

    if (markAttendance.isSuccess) {
      return { status: "success", message: t("attendance.success") }
    }

    if (markAttendance.isError) {
      const classified = classifyAttendanceError(markAttendance.error)
      return { status: classified.status, message: t(classified.messageKey) }
    }

    return { status: "loading", message: t("attendance.markingAttendance") }
  }

  useEffect(() => {
    if (!validEventId) return
    if (!token) return
    if (!isWellFormedToken(token)) return
    if (!isLoaded) return
    if (!isSignedIn) {
      setShowAuthDialog(true)
      return
    }

    const requestKey = `${eventId}:${token}`
    if (submittedKeyRef.current === requestKey) return

    submittedKeyRef.current = requestKey
    submitAttendance({ eventId, attendanceToken: token })
  }, [validEventId, token, eventId, isSignedIn, isLoaded, submitAttendance])

  const result = getResultFromMutation()
  const canGiveFeedback =
    validEventId &&
    (result.status === "success" || result.status === "already-checked-in")
  const checkInData = markAttendance.data

  const getIcon = () => {
    switch (result.status) {
      case "loading":
        return <Loader2 className="size-8 animate-spin text-primary" />
      case "success":
      case "already-checked-in":
        return <CheckCircle2 className="size-8 text-green" />
      case "error":
        return <XCircle className="size-8 text-red" />
      case "missing-token":
      case "broken-token":
        return <AlertTriangle className="size-8 text-yellow-ink" />
      case "auth-required":
        return <Clock className="size-8 text-blue" />
      default:
        return null
    }
  }

  const getTitle = () => {
    switch (result.status) {
      case "loading":
        return t("attendance.processing")
      case "success":
        return t("attendance.confirmed")
      case "already-checked-in":
        return t("attendance.alreadyCheckedInTitle")
      case "error":
        return t("attendance.failed")
      case "missing-token":
        return t("attendance.invalidLink")
      case "broken-token":
        return t("attendance.brokenLinkTitle")
      case "auth-required":
        return t("attendance.signInRequired")
      default:
        return ""
    }
  }

  const getCardStyle = () => {
    switch (result.status) {
      case "success":
      case "already-checked-in":
        return "border-green/30 bg-green-soft"
      case "error":
        return "border-red/30 bg-red-soft"
      case "missing-token":
      case "broken-token":
        return "border-yellow/30 bg-yellow-soft"
      case "auth-required":
        return "border-blue/30 bg-blue-soft"
      default:
        return ""
    }
  }

  return (
    <>
      <AuthRequiredDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        title={t("attendance.dialog.title")}
        description={t("attendance.dialog.description")}
      />
      <div
        dir={rtl ? "rtl" : "ltr"}
        className="page max-w-lg space-y-5 py-6 lg:py-10"
      >
        <Card className={`text-center ${getCardStyle()}`}>
          <CardHeader className="justify-items-center space-y-3 pb-3">
            <div
              className="mx-auto flex size-14 items-center justify-center rounded-full bg-card/80"
              aria-hidden="true"
            >
              {getIcon()}
            </div>
            <div className="space-y-1">
              {event ? (
                <p className="text-xs font-medium text-muted-foreground">
                  <bdi>{event.name}</bdi>
                </p>
              ) : null}
              <CardTitle className="text-2xl">{getTitle()}</CardTitle>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {result.message}
            </p>

            {result.status === "success" && checkInData ? (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {checkInData.total_days > 1 && checkInData.day != null ? (
                  <Badge variant="secondary" className="gap-1.5 tabular-nums">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    {t("attendance.dayProgress", {
                      day: checkInData.day,
                      total: checkInData.total_days,
                    })}
                  </Badge>
                ) : null}
                {checkInData.points > 0 ? (
                  <Badge variant="secondary" className="gap-1.5 tabular-nums">
                    <Award className="size-3.5" aria-hidden="true" />
                    {t("attendance.pointsEarned", { points: checkInData.points })}
                  </Badge>
                ) : null}
              </div>
            ) : null}
          </CardContent>

          {result.status === "auth-required" ? (
            <CardFooter className="justify-center pt-0">
              <Button type="button" onClick={() => setShowAuthDialog(true)}>
                {t("attendance.signInButton")}
              </Button>
            </CardFooter>
          ) : canGiveFeedback || result.status === "error" ? (
            <CardFooter className="flex flex-wrap items-center justify-center gap-2 pt-0">
              {validEventId ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/events/${eventId}`}>
                    {t("attendance.viewEvent")}
                  </Link>
                </Button>
              ) : null}
              {canGiveFeedback ? (
                <Button asChild variant="ghost" size="sm">
                  <Link href="/profile">{t("attendance.viewProfile")}</Link>
                </Button>
              ) : null}
            </CardFooter>
          ) : null}
        </Card>

        {canGiveFeedback ? <AttendanceFeedbackCard eventId={eventId} /> : null}
      </div>
    </>
  )
}

function SuspenseFallback() {
  return (
    <div className="page max-w-lg py-6 lg:py-10">
      <Card className="text-center">
        <CardHeader className="justify-items-center space-y-3 pb-3">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-muted">
            <Loader2 className="size-8 animate-spin text-primary" />
          </div>
          <CardTitle className="text-2xl">Processing...</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Marking attendance...</p>
        </CardContent>
      </Card>
    </div>
  )
}

export default function AttendancePage() {
  return (
    <Suspense fallback={<SuspenseFallback />}>
      <AttendanceContent />
    </Suspense>
  )
}
