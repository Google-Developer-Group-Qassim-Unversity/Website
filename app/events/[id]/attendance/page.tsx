"use client"

import Link from "next/link"
import { useSearchParams, useParams } from "next/navigation"
import { useEffect, useRef, useState, Suspense, type ReactNode } from "react"
import { useAuth } from "@clerk/nextjs"
import {
  AlertTriangle,
  Award,
  CalendarDays,
  CheckCircle2,
  Loader2,
  LogIn,
  XCircle,
  type LucideIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"

import { AttendanceFeedbackCard } from "@/components/attendance/attendance-feedback-card"
import { AuthRequiredDialog } from "@/components/auth-required-dialog"
import { RibbonBand } from "@/components/ribbon"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
      return { status: "success", message: "" }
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
      <div dir={rtl ? "rtl" : "ltr"} className="page max-w-lg space-y-5 pt-2 pb-6 lg:py-10">
        <StatusCard
          status={result.status}
          eventName={event?.name}
          title={getTitle()}
          message={result.message}
        >
          {result.status === "success" && checkInData ? (
            <div className="mt-3 flex flex-wrap gap-2 empty:hidden">
              {checkInData.points > 0 ? (
                <Badge variant="yellow" className="tabular-nums">
                  <Award aria-hidden="true" />
                  {t("attendance.pointsEarned", { points: checkInData.points })}
                </Badge>
              ) : null}
              {checkInData.total_days > 1 && checkInData.day != null ? (
                <Badge variant="secondary" className="tabular-nums">
                  <CalendarDays aria-hidden="true" />
                  {t("attendance.dayProgress", {
                    day: checkInData.day,
                    total: checkInData.total_days,
                  })}
                </Badge>
              ) : null}
            </div>
          ) : null}

          {result.status === "auth-required" ? (
            <Button type="button" className="mt-6" onClick={() => setShowAuthDialog(true)}>
              {t("attendance.signInButton")}
            </Button>
          ) : result.status !== "loading" && validEventId ? (
            <div className="mt-6 flex flex-wrap gap-2">
              <Button asChild variant="secondary">
                <Link href={`/events/${eventId}`}>{t("attendance.viewEvent")}</Link>
              </Button>
              {canGiveFeedback ? (
                <Button asChild variant="ghost">
                  <Link href="/profile">{t("attendance.viewProfile")}</Link>
                </Button>
              ) : null}
            </div>
          ) : null}
        </StatusCard>

        {canGiveFeedback ? <AttendanceFeedbackCard eventId={eventId} /> : null}
      </div>
    </>
  )
}

const STATUS_LOOK: Record<AttendanceStatus, { icon: LucideIcon; tile: string }> = {
  loading: { icon: Loader2, tile: "bg-surface-2 text-ink-2 [&>svg]:animate-spin" },
  success: { icon: CheckCircle2, tile: "bg-green-soft text-green-ink" },
  "already-checked-in": { icon: CheckCircle2, tile: "bg-green-soft text-green-ink" },
  error: { icon: XCircle, tile: "bg-red-soft text-red-ink" },
  "missing-token": { icon: AlertTriangle, tile: "bg-yellow-soft text-yellow-ink" },
  "broken-token": { icon: AlertTriangle, tile: "bg-yellow-soft text-yellow-ink" },
  "auth-required": { icon: LogIn, tile: "bg-blue-soft text-blue-ink" },
}

/** What happened to this check-in. The ribbon is only for a check-in that worked. */
function StatusCard({
  status,
  eventName,
  title,
  message,
  children,
}: {
  status: AttendanceStatus
  eventName?: string
  title: string
  message?: string
  children?: ReactNode
}) {
  const { icon: Icon, tile } = STATUS_LOOK[status]
  return (
    <div className="overflow-hidden rounded-4xl bg-card shadow-card">
      {status === "success" ? <RibbonBand /> : null}
      <div className={`px-5 pb-7 sm:px-8 sm:pb-8 ${status === "success" ? "pt-3" : "pt-6 sm:pt-8"}`}>
        <span className={`grid size-14 place-items-center rounded-[20px] ${tile}`}>
          <Icon className="size-6.5" aria-hidden="true" />
        </span>
        <div role="status">
          <h1 className="mt-4 text-[28px] leading-tight font-black text-balance text-foreground">{title}</h1>
          {eventName ? (
            <p className="mt-1.5 font-bold text-ink-2">
              <bdi>{eventName}</bdi>
            </p>
          ) : null}
          {message ? <p className="mt-1.5 leading-7">{message}</p> : null}
        </div>
        {children}
      </div>
    </div>
  )
}

function SuspenseFallback() {
  const { t } = useTranslation()
  return (
    <div className="page max-w-lg pt-2 pb-6 lg:py-10">
      <StatusCard
        status="loading"
        title={t("attendance.processing")}
        message={t("attendance.markingAttendance")}
      />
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
