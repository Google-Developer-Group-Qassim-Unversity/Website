"use client"

import { useSearchParams } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { Suspense } from "react"
import { Loader2 } from "lucide-react"
import { useTranslation } from 'react-i18next'
import '@/lib/i18n-client'

function GoogleFormContent() {
  const searchParams = useSearchParams()
  const { user, isLoaded } = useUser()
  const { t } = useTranslation()
  const formUrl = searchParams.get("formUrl")
  
  // These entry IDs are known to only be correct for whichever form they were
  // captured from - Google Forms assigns fresh, unrelated question IDs to
  // every form (even ones cloned from the same template), so prefill can
  // silently no-op on other forms - confirmed empirically across two real
  // event forms. Backend matching (submissions.py: extract_email_answer)
  // no longer depends on this ID being right, so a failed prefill just means
  // the member types their email manually; it doesn't break the sync.
  const UNI_ID_ENTRY_ID = "93677613"
  const NAME_ENTRY_ID = "252260641"
  const PERSONAL_EMAIL_ENTRY_ID = "198445310"
  const GENDER_ENTRY_ID = "2044474363"

  if (!formUrl) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-ink-2">{t('googleForm.noFormUrl')}</p>
      </div>
    )
  }

  if (!isLoaded || !user) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-ink-3" />
      </div>
    )
  }

  const metadata = user.publicMetadata

  const userName = (metadata.fullArabicName as string) || ""
  const userEmail = (metadata.personalEmail as string) || ""
  const uniId = (metadata.uni_id as string) || ""
  const gender = (metadata.gender as string) || ""

  const genderMap: Record<string, string> = {
    "Male": "طلاب",
    "Female": "طالبات"
  }
  const arabicGender = gender ? genderMap[gender] || "" : ""

  console.log(`User Data for Form Prefill: ${userName}, ${userEmail}, ${uniId}`)
  
  const url = new URL(formUrl)
  if (uniId) url.searchParams.append(`entry.${UNI_ID_ENTRY_ID}`, uniId)
  if (userName) url.searchParams.append(`entry.${NAME_ENTRY_ID}`, userName)
  if (userEmail) url.searchParams.append(`entry.${PERSONAL_EMAIL_ENTRY_ID}`, userEmail)
  if (arabicGender) url.searchParams.append(`entry.${GENDER_ENTRY_ID}`, arabicGender)
  
  const googleFormUrl = url.toString()

  return (
    <div className="w-full h-full">
      <iframe
        src={googleFormUrl}
        width="100%"
        height="100%"
        title="Google Form"
        className="border-0"
      >
        {t('googleForm.loading')}
      </iframe>
    </div>
  )
}

export default function GoogleFormPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-full">
          <Loader2 className="h-8 w-8 animate-spin text-ink-3" />
        </div>
      }
    >
      <GoogleFormContent />
    </Suspense>
  )
}
