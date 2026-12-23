'use client'

import * as React from 'react'
import { useUser } from '@clerk/nextjs'
import { toast } from 'sonner'
import { Loader2, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { updateClerkMetadata, promoteEmailToPrimary } from '@/lib/actions'
import { useCurrentMember } from '@/hooks/queries/use-current-member'
import { useUpdateProfile } from '@/hooks/mutations/use-update-profile'
import type { UpdateMemberData } from '@/lib/api/types'
import { ApiError } from '@/lib/api/errors'
import { GRADUATED_LEVEL, QU_COLLEGES, UNI_LEVELS } from '@/lib/constants'
import { useTranslation } from 'react-i18next'
import '@/lib/i18n-client'

/** Picking this asks for the college's name. */
const OTHER_COLLEGE = 'أخرى'

interface FormData {
  uni_id: string
  fullArabicName: string
  publicName: string
  saudiPhone: string
  gender: 'Male' | 'Female'
  uniLevel: number | null
  uniCollege: string
  uniCollegeOther: string
  personalEmail: string
}

const DEFAULT_FORM: FormData = {
  uni_id: '',
  fullArabicName: '',
  publicName: '',
  saudiPhone: '',
  gender: 'Male',
  uniLevel: null,
  uniCollege: '',
  uniCollegeOther: '',
  personalEmail: '',
}

export function ProfileForm() {
  const { user, isLoaded } = useUser()
  const updateProfile = useUpdateProfile()
  const currentMember = useCurrentMember()
  const member = currentMember.data
  const { t, i18n } = useTranslation()
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [showOtherCollege, setShowOtherCollege] = React.useState(false)

  const [formData, setFormData] = React.useState<FormData>(DEFAULT_FORM)
  const [initialData, setInitialData] = React.useState<FormData | null>(null)
  const [errors, setErrors] = React.useState<Partial<Record<keyof FormData, string>>>({})

  const isDirty = React.useMemo(() => {
    if (!initialData) return false
    return JSON.stringify(formData) !== JSON.stringify(initialData)
  }, [formData, initialData])

  // Signed in with a real uni_id/password account (Clerk's primary email is the
  // synthetic <uni_id>@qu.edu.sa address) vs. a Google account (a real personal email).
  // Mirrors the same check used at onboarding time in score-leaderboard-authentication.
  const primaryEmail = user?.primaryEmailAddress?.emailAddress
  const isQuAccount = !!primaryEmail && /^\d{9}@qu\.edu\.sa$/i.test(primaryEmail)
  const isEmailLocked = !!primaryEmail && !isQuAccount

  // Still on the synthetic uni_id primary even though a Google sign-in may
  // have already linked the real personal email as a verified secondary
  // (Clerk's native account linking doesn't promote it to primary on its
  // own). Computed entirely from data useUser() already has loaded - no
  // network call - so this is non-null only in the one-time window right
  // after linking, not on every ordinary page load.
  const linkedGoogleEmailId = React.useMemo(() => {
    if (!user || !isQuAccount) return null
    const googleAccount = user.externalAccounts.find((acc) => acc.provider === 'google')
    if (!googleAccount?.emailAddress) return null
    const match = user.emailAddresses.find(
      (e) =>
        e.emailAddress.toLowerCase() === googleAccount.emailAddress!.toLowerCase() &&
        e.verification?.status === 'verified'
    )
    return match?.id ?? null
  }, [user, isQuAccount])

  React.useEffect(() => {
    if (!isLoaded || !user || currentMember.isPending) return

    const metadata = user.publicMetadata as Record<string, unknown>
    const college = member ? (member.uni_college || '') : ((metadata?.uniCollege as string) || '')
    const isOther = !!college && !(QU_COLLEGES as readonly string[]).includes(college)

    const data: FormData = {
      uni_id: (metadata?.uni_id as string) || '',
      fullArabicName: member?.name ?? ((metadata?.fullArabicName as string) || ''),
      publicName: member?.public_name ?? '',
      saudiPhone: member ? (member.phone_number || '') : ((metadata?.saudiPhone as string) || ''),
      gender: member?.gender ?? ((metadata?.gender as FormData['gender']) || 'Male'),
      uniLevel: member ? member.uni_level : ((metadata?.uniLevel as number | undefined) ?? null),
      uniCollege: isOther ? OTHER_COLLEGE : college,
      uniCollegeOther: isOther ? college : '',
      personalEmail: member?.email ?? ((metadata?.personalEmail as string) || primaryEmail || ''),
    }

    setFormData(data)
    setInitialData(data)
    setShowOtherCollege(isOther)
    setIsLoading(false)
  }, [isLoaded, user, member, currentMember.isPending, primaryEmail])

  // Only fires the privileged write when there's actually something to
  // promote (see linkedGoogleEmailId above). Reload so isEmailLocked picks
  // up the change immediately instead of only on the next page load.
  React.useEffect(() => {
    if (!linkedGoogleEmailId) return

    promoteEmailToPrimary(linkedGoogleEmailId).then((result) => {
      if (result.promoted) {
        user?.reload()
      }
    })
  }, [linkedGoogleEmailId])

  const handleChange = (field: keyof FormData, value: string | number | null) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {}

    if (!formData.fullArabicName.trim()) {
      newErrors.fullArabicName = t('profileForm.errors.nameRequired')
    }

    if (!formData.publicName.trim()) {
      newErrors.publicName = t('profileForm.errors.publicNameRequired')
    }

    if (!formData.saudiPhone) {
      newErrors.saudiPhone = t('profileForm.errors.phoneRequired')
    } else if (!/^05\d{8}$/.test(formData.saudiPhone)) {
      newErrors.saudiPhone = t('profileForm.errors.phoneInvalid')
    }

    // Academic level/college are optional - not everyone is a current QU student.
    if (formData.uniCollege === OTHER_COLLEGE && !formData.uniCollegeOther.trim()) {
      newErrors.uniCollegeOther = t('profileForm.errors.collegeOtherRequired')
    }

    if (!isEmailLocked) {
      if (!formData.personalEmail) {
        newErrors.personalEmail = t('profileForm.errors.emailRequired')
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.personalEmail)) {
        newErrors.personalEmail = t('profileForm.errors.emailInvalid')
      } else if (formData.personalEmail.endsWith('@qu.edu.sa')) {
        newErrors.personalEmail = t('profileForm.errors.emailUniversity')
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!member || !isDirty || !validateForm()) return

    setIsSaving(true)

    try {
      const college = (formData.uniCollege === OTHER_COLLEGE ? formData.uniCollegeOther : formData.uniCollege) || null

      const clerkData = {
        uni_id: formData.uni_id,
        fullArabicName: formData.fullArabicName.trim(),
        saudiPhone: formData.saudiPhone,
        gender: formData.gender,
        uniLevel: formData.uniLevel,
        uniCollege: college,
        personalEmail: formData.personalEmail,
      }

      const backendData: UpdateMemberData = {
        name: formData.fullArabicName.trim(),
        public_name: formData.publicName.trim(),
        email: formData.personalEmail,
        phone_number: formData.saudiPhone,
        gender: formData.gender,
        uni_level: formData.uniLevel,
        uni_college: college,
      }

      // The member API owns both names. Persist it before syncing sign-in metadata.
      const updatedMember = await updateProfile.mutateAsync(backendData)
      const savedData = {
        ...formData,
        fullArabicName: updatedMember.name,
        publicName: updatedMember.public_name,
      }
      setFormData(savedData)
      setInitialData(savedData)

      // A public-name-only change does not need a sign-in metadata update.
      const otherFieldsChanged = initialData && Object.keys(clerkData).some((key) => {
        const field = key as keyof typeof clerkData
        if (field === 'uniCollege') {
          const previousCollege = initialData.uniCollege === OTHER_COLLEGE
            ? initialData.uniCollegeOther : initialData.uniCollege
          return college !== (previousCollege || null)
        }
        return clerkData[field] !== initialData[field]
      })
      if (otherFieldsChanged) {
        const clerkResult = await updateClerkMetadata(clerkData)
        if (clerkResult.error) {
          toast.warning(t('profileForm.toast.metadataSyncFailed'))
          return
        }
        await user?.reload()
      }

      toast.success(t('profileForm.toast.success'))
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error(t(error instanceof ApiError && error.status === 409
        ? 'profileForm.toast.emailConflict' : 'profileForm.toast.error'))
    } finally {
      setIsSaving(false)
    }
  }

  if (!isLoaded || isLoading) return <Skeleton className="h-[560px] rounded-4xl" />

  const isMissing = currentMember.error instanceof ApiError && currentMember.error.status === 404

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-x-4.5 gap-y-5 rounded-4xl bg-card px-4.5 py-5 shadow-card md:p-7 lg:grid-cols-2 [&>*]:min-w-0">
      <h2 className="text-xl leading-7 font-extrabold text-foreground lg:col-span-2 lg:text-2xl">{t('profileForm.title')}</h2>

      {currentMember.isError && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-3xl bg-red-soft px-5 py-4 text-[15px] text-red-ink lg:col-span-2">
          <p className="flex-1 basis-56">{t(isMissing ? 'profileForm.memberMissing' : 'profileForm.memberLoadFailed')}</p>
          <Button type="button" variant="outline" disabled={currentMember.isFetching} onClick={() => void currentMember.refetch()}>
            {t('profileForm.retry')}
          </Button>
        </div>
      )}

      <Field id="full-name" label={t('profileForm.fullName')} note={t('profileForm.fullName.note')} error={errors.fullArabicName}>
        <Input maxLength={50} value={formData.fullArabicName} onChange={(e) => handleChange('fullArabicName', e.target.value)}
          placeholder={t('profileForm.name.placeholder')} disabled={isSaving} />
      </Field>

      <Field id="public-name" label={t('profileForm.publicName')} hint={t('profileForm.publicName.hint')} error={errors.publicName}>
        <Input maxLength={150} value={formData.publicName} onChange={(e) => handleChange('publicName', e.target.value)} disabled={isSaving || !member} />
      </Field>

      <Field id="phone" label={t('profileForm.phone')} error={errors.saudiPhone}>
        <Input type="tel" inputMode="numeric" autoComplete="tel" value={formData.saudiPhone} onChange={(e) => handleChange('saudiPhone', e.target.value.slice(0, 10))}
          placeholder="05xxxxxxxx" dir="ltr" disabled={isSaving} className="rtl:text-right" />
      </Field>

      <fieldset disabled={isSaving}>
        <legend className="mb-2 text-[15px] leading-6 font-bold text-foreground">{t('profileForm.gender')}</legend>
        <div className="grid h-12 grid-cols-2 gap-1 rounded-lg bg-surface-3 p-1 dark:bg-surface-2">
          {(['Male', 'Female'] as const).map((gender) => (
            <label key={gender} className="grid cursor-pointer place-items-center rounded-[calc(var(--radius-lg)-4px)] text-[15px] font-bold text-ink-2 transition-colors has-checked:bg-card has-checked:text-foreground has-checked:shadow-card has-focus-visible:outline-2 has-focus-visible:outline-ring dark:has-checked:bg-surface-3">
              <input type="radio" name="gender" value={gender} checked={formData.gender === gender} onChange={() => handleChange('gender', gender)} className="sr-only" />
              {t(gender === 'Male' ? 'profileForm.gender.male' : 'profileForm.gender.female')}
            </label>
          ))}
        </div>
      </fieldset>

      <Field id="college" label={t('profileForm.college')} error={errors.uniCollege}>
        <Select
          value={formData.uniCollege}
          onValueChange={(v) => {
            handleChange('uniCollege', v)
            setShowOtherCollege(v === OTHER_COLLEGE)
          }}
          dir={i18n.dir()}
          disabled={isSaving}
        >
          <SelectTrigger id="college" className="w-full">
            <SelectValue placeholder={t('profileForm.college.placeholder')} />
          </SelectTrigger>
          <SelectContent>
            {[...QU_COLLEGES, OTHER_COLLEGE].map((college) => (
              <SelectItem key={college} value={college}>{college}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field id="level" label={t('profileForm.level')}>
        <Select value={formData.uniLevel !== null ? String(formData.uniLevel) : ''} onValueChange={(v) => handleChange('uniLevel', v ? Number(v) : null)} disabled={isSaving} dir={i18n.dir()}>
          <SelectTrigger id="level" className="w-full">
            <SelectValue placeholder={t('profileForm.level.placeholder')} />
          </SelectTrigger>
          <SelectContent>
            {UNI_LEVELS.map((level) => (
              <SelectItem key={level} value={String(level)}>
                {level === GRADUATED_LEVEL ? t('profileForm.level.graduated') : level}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      {showOtherCollege && (
        <Field id="college-other" label={t('profileForm.collegeOther')} error={errors.uniCollegeOther} className="lg:col-span-2">
          <Input value={formData.uniCollegeOther} onChange={(e) => handleChange('uniCollegeOther', e.target.value)}
            placeholder={t('profileForm.collegeOther.placeholder')} disabled={isSaving} />
        </Field>
      )}

      <Field id="email" label={t('profileForm.email')} hint={t(isEmailLocked ? 'profileForm.email.lockedHint' : 'profileForm.email.hint')} error={errors.personalEmail}>
        {isEmailLocked ? (
          <LockedValue>{formData.personalEmail}</LockedValue>
        ) : (
          <Input type="email" autoComplete="email" value={formData.personalEmail} onChange={(e) => handleChange('personalEmail', e.target.value)}
            placeholder="example@example.com" dir="ltr" disabled={isSaving} className="rtl:text-right" />
        )}
      </Field>

      <Field id="uni-id" label={t('profileForm.uniId')}>
        <LockedValue>{formData.uni_id || t('profileForm.uniId.notLinked')}</LockedValue>
      </Field>

      <div className="flex flex-wrap items-center justify-end gap-4 border-t border-line pt-5 lg:col-span-2">
        {!isDirty && member ? <p className="flex-1 text-sm">{t('profileForm.allSaved')}</p> : null}
        <Button type="submit" size="lg" className="max-md:w-full" disabled={!member || !isDirty || isSaving}>
          {isSaving ? <Loader2 className="animate-spin" /> : null}
          {t(isSaving ? 'profileForm.saving' : 'profileForm.save')}
        </Button>
      </div>
    </form>
  )
}

/** A label, its control, and the line under it: what went wrong when something did, a hint otherwise. */
function Field({ id, label, note, hint, error, className, children }: { id: string; label: string; note?: string; hint?: string; error?: string; className?: string; children: React.ReactElement<React.ComponentProps<'input'>> }) {
  const line = error ?? hint
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex flex-wrap items-baseline gap-x-2 text-[15px] leading-6 font-bold text-foreground">
        <span>{label}</span>
        {note ? <span className="text-sm font-medium text-ink-2">{note}</span> : null}
      </label>
      {children.type === Input ? React.cloneElement(children, { id, 'aria-invalid': !!error, 'aria-describedby': line ? `${id}-line` : undefined }) : children}
      {line ? <p id={`${id}-line`} className={error ? 'mt-1.5 text-sm text-red-ink' : 'mt-1.5 text-sm'}>{line}</p> : null}
    </div>
  )
}

function LockedValue({ children }: { children: string }) {
  return (
    <p className="flex min-h-12 items-center gap-2.5 rounded-lg border border-dashed border-line-strong bg-surface-2 px-4 text-[15px]">
      <Lock className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
      <bdi className="min-w-0 wrap-break-word">{children}</bdi>
    </p>
  )
}
