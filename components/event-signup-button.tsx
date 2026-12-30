"use client"

import { useState } from "react"
import { useUser } from "@clerk/nextjs"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { useSubmissionStatus } from "@/hooks/queries/use-submission-status"
import { useEventSignup } from "@/hooks/mutations/use-event-signup"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { AuthRequiredDialog } from "@/components/auth-required-dialog"
import { EventRegistrationMenu } from "@/components/event-registration-menu"
import { Loader2, CheckCircle2, FileText, Clock, Lock, QrCode } from "lucide-react"
import { ApiError } from "@/lib/api/errors"
import {
  getEffectiveRegistrationStatus,
  getEventPhase,
  isRegistrationOpen,
} from "@/lib/event-utils"
import type { ApiEventItem, ApiOpenEventItem } from "@/lib/api/types"
import { useTranslation } from 'react-i18next'
import '@/lib/i18n-client'

interface EventSignupButtonProps {
  event: ApiEventItem | ApiOpenEventItem
  className?: string
}

const PARTIAL_DELAY_MS = 1 * 60 * 1000

export function EventSignupButton({
  event,
  className,
}: EventSignupButtonProps) {
  const { isSignedIn, isLoaded } = useUser()
  const router = useRouter()
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [showAuthDialog, setShowAuthDialog] = useState(false)

  const formId = event.form_id ?? null
  const hasRegistrationForm =
    event.status === "published" &&
    formId !== null &&
    event.form_type != null &&
    event.form_type !== "none"

  const {
    data: submissionData,
    isLoading: isCheckingStatus,
    error: statusError,
  } = useSubmissionStatus(hasRegistrationForm ? formId : null)

  const signupMutation = useEventSignup()

  if (!hasRegistrationForm || formId === null) {
    return null
  }

  const effectiveRegStatus = getEffectiveRegistrationStatus(event)
  const registrationOpen = isRegistrationOpen(event)

  const getSubmissionStatus = () => {
    if (!submissionData) return false
    if (submissionData.submission_status === 'partial' && submissionData.submission_timestamp) {
      const submissionTime = new Date(submissionData.submission_timestamp).getTime()
      const elapsed = Date.now() - submissionTime
      if (elapsed < PARTIAL_DELAY_MS) {
        return false
      }
      return 'partial'
    }
    return submissionData.submission_status
  }

  const submissionStatus = getSubmissionStatus()
  const statusCheckError = !!statusError

  const isCompleted = submissionStatus === true
  const isPartial = submissionStatus === 'partial'
  const isClosedForUnregistered = !registrationOpen && !isCompleted && !isPartial

  const handleButtonClick = () => {
    if (!registrationOpen) {
      return
    }

    if (!isSignedIn) {
      setShowAuthDialog(true)
      return
    }

    if (submissionStatus === 'partial' && event.google_responders_url) {
      router.push(`/events/${event.id}/form?formUrl=${encodeURIComponent(event.google_responders_url)}`)
      return
    }

    setIsOpen(true)
  }

  const signupErrorMessage = (err: unknown) => {
    if (err instanceof ApiError && err.code === "registration_closed") {
      return t("eventSignup.registrationClosedSignup")
    }
    return err instanceof Error ? err.message : t("eventSignup.somethingWentWrong")
  }

  const handleSignup = async () => {
    const submissionType = event.form_type === 'google' ? 'partial' : 'none'

    try {
      await signupMutation.mutateAsync({
        formId,
        submissionType,
      })

      setIsOpen(false)

      if (event.form_type === "google" && event.google_responders_url) {
        router.push(`/events/${event.id}/form?formUrl=${encodeURIComponent(event.google_responders_url)}`)
      } else {
        toast.success(`${t('eventSignup.successToast')} ${event.name}!`)
        router.refresh()
      }
    } catch (err) {
      if (err instanceof ApiError && err.code === "registration_closed") {
        setIsOpen(false)
        queryClient.invalidateQueries({ queryKey: ["events"] })
        router.refresh()
      }
      toast.error(signupErrorMessage(err))
    }
  }

  const isDisabled =
    !isLoaded ||
    isCheckingStatus ||
    isCompleted ||
    statusCheckError ||
    !registrationOpen

  const getButtonVariant = () => {
    if (isClosedForUnregistered) {
      return "secondary" as const
    }
    return "default" as const
  }

  const getButtonContent = () => {
    if (statusCheckError) {
      return t('eventSignup.somethingWentWrong')
    }
    if (isCompleted) {
      return (
        <>
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {t('eventSignup.signedUp')}
        </>
      )
    }
    if (isPartial) {
      return (
        <>
          <FileText className="h-4 w-4 shrink-0" />
          {t('eventSignup.fillGoogleForm')}
        </>
      )
    }
    if (!registrationOpen) {
      if (effectiveRegStatus === "not_open") {
        return (
          <>
            <Clock className="h-4 w-4 shrink-0" />
            {t('eventSignup.opensSoon')}
          </>
        )
      }
      return (
        <>
          <Lock className="h-4 w-4 shrink-0" />
          {t('eventSignup.registrationClosedLabel')}
        </>
      )
    }
    return t('eventSignup.signUp')
  }

  const getButtonClassName = () => {
    if (statusCheckError) {
      return "disabled:bg-yellow-soft disabled:text-yellow-ink"
    }
    if (isCompleted) {
      return "bg-green-soft text-green-ink hover:bg-green-soft disabled:bg-green-soft disabled:text-green-ink"
    }
    if (isPartial) {
      return "bg-yellow text-pill-ink hover:bg-yellow/85"
    }
    return ""
  }

  return (
    <>
      <AuthRequiredDialog
        open={showAuthDialog}
        onOpenChange={setShowAuthDialog}
        title={t('eventSignup.signInRequired')}
        description={t('eventSignup.signInDescription')}
      />

      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
          {/* At the door, the phone is what gets scanned. */}
          {isCompleted && event.location_type !== "online" && getEventPhase(event) === "live" && (
            <Button asChild size="lg" className="mb-1 md:hidden">
              <Link href="/wallet"><QrCode />{t("eventSignup.showCard")}</Link>
            </Button>
          )}
          <div className="flex items-center gap-2">
            <Button
              variant={getButtonVariant()}
              className={`flex-1 ${getButtonClassName()}`}
              onClick={handleButtonClick}
              disabled={isDisabled}
            >
              {getButtonContent()}
            </Button>
            {registrationOpen && (isCompleted || isPartial) && (
              <EventRegistrationMenu
                event={{ id: event.id, name: event.name, form_id: formId }}
              />
            )}
          </div>
          {!registrationOpen && !isCompleted && isPartial && effectiveRegStatus === "closed" && (
            <p className="text-xs text-muted-foreground text-center" dir="auto">
              {t('eventSignup.registrationClosedSignup')}
            </p>
          )}
        </div>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('eventSignup.confirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('eventSignup.confirmDescription')} {event.name}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {signupMutation.error && (
            <div className="text-sm text-red bg-red-soft p-3 rounded-md">
              {signupErrorMessage(signupMutation.error)}
            </div>
          )}
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel disabled={signupMutation.isPending}>{t('eventSignup.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleSignup} disabled={signupMutation.isPending}>
              {signupMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('eventSignup.signingUp')}
                </>
              ) : event.form_type === "google" ? (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  {t('eventSignup.confirmAndFillForm')}
                </>
              ) : (
                t('eventSignup.confirm')
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
