"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useUser, useAuth } from "@clerk/nextjs"
import {
  WalletCardData,
  ProfileSocialLink,
  ProfileVisibility,
} from "@/lib/wallet-themes"
import { NoticeCard } from "@/components/notice-card"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { useCurrentUrl } from "@/hooks/use-current-url"
import { withRedirectParam } from "@/lib/redirect-config"
import { Check, Copy, IdCard, Loader2, Lock, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

export default function ProfileEditorPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const { isLoaded, isSignedIn, user } = useUser()
  const { getToken } = useAuth()
  const currentUrl = useCurrentUrl()

  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [officialName, setOfficialName] = useState("")
  const [publicName, setPublicName] = useState("")
  const [profileData, setProfileData] = useState<WalletCardData | null>(null)

  useEffect(() => {
    if (!isLoaded) return

    if (!isSignedIn) {
      setLoading(false)
      return
    }

    const fetchMyProfile = async () => {
      try {
        const token = await getToken()
        const res = await fetch("/api/wallet/me", {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        })

        if (!res.ok) {
          throw new Error("Failed to load profile")
        }

        const data = await res.json()
        const prof = data.profile || {}

        if (!prof.uuid) {
          // If no wallet profile exists yet, redirect to /wallet to create one
          router.push("/wallet")
          return
        }

        setOfficialName(data.official_name || "")
        setPublicName(data.public_name || "")
        setProfileData({
          uuid: prof.uuid,
          fullName: data.public_name || "عضو GDG",
          nameLanguage: "ar",
          isAdmin: Boolean(data.is_admin),
          uniId: data.uni_id,
          email: data.email || user?.primaryEmailAddress?.emailAddress || "",
          phone: data.phone_number || "",
          countryCode: "+966",
          themeId: prof.theme_id || "gdg-blue",
          userStatus: prof.user_status || "student",
          educationLevel: prof.education_level || "university",
          institution: prof.institution || data.uni_college || "جامعة القصيم",
          major: prof.major || data.uni_college || "",
          studyYearOrLevel: prof.study_year_or_level || (data.uni_level ? `المستوى ${data.uni_level}` : ""),
          bio: prof.bio || "",
          socialLinks: prof.social_links || [],
          visibility: prof.visibility || {
            showPhone: false,
            showEmail: false,
            showAcademic: true,
            showBio: true,
          },
        })
      } catch (err) {
        console.error("Error loading editor profile:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchMyProfile()
  }, [isLoaded, isSignedIn, getToken, user, router])

  const handleAddSocialLink = () => {
    if (!profileData) return
    const newLink: ProfileSocialLink = {
      id: Date.now().toString(),
      platform: "linkedin",
      url: "",
      label: "",
    }
    setProfileData({
      ...profileData,
      socialLinks: [...(profileData.socialLinks || []), newLink],
    })
  }

  const handleUpdateSocialLink = (id: string, field: keyof ProfileSocialLink, value: string) => {
    if (!profileData) return
    setProfileData({
      ...profileData,
      socialLinks: (profileData.socialLinks || []).map((link) =>
        link.id === id ? { ...link, [field]: value } : link
      ),
    })
  }

  const handleRemoveSocialLink = (id: string) => {
    if (!profileData) return
    setProfileData({
      ...profileData,
      socialLinks: (profileData.socialLinks || []).filter((link) => link.id !== id),
    })
  }

  const handleToggleVisibility = (field: keyof ProfileVisibility) => {
    if (!profileData) return
    setProfileData({
      ...profileData,
      visibility: {
        ...profileData.visibility,
        [field]: !profileData.visibility?.[field],
      },
    })
  }

  const handleSave = async () => {
    if (!profileData || isSaving) return
    if (!officialName.trim() || !publicName.trim()) {
      toast.error(t("cardEditor.namesNeeded"))
      return
    }
    setIsSaving(true)
    try {
      const token = await getToken()
      const res = await fetch("/api/wallet/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          official_name: officialName.trim(),
          public_name: publicName.trim(),
          theme_id: profileData.themeId,
          user_status: profileData.userStatus,
          education_level: profileData.educationLevel,
          institution: profileData.institution,
          major: profileData.major,
          study_year_or_level: profileData.studyYearOrLevel,
          bio: profileData.bio,
          social_links: profileData.socialLinks,
          visibility: profileData.visibility,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        const message = Array.isArray(err.detail)
          ? err.detail.map((item: { msg: string }) => item.msg).join("، ")
          : err.detail
        throw new Error(message || t("cardEditor.saveFailed"))
      }

      const saved = await res.json()
      setOfficialName(saved.official_name)
      setPublicName(saved.public_name)
      router.refresh()
      toast.success(t("cardEditor.saved"))
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || t("cardEditor.saveFailed"))
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopyPublicLink = async () => {
    if (!profileData?.uuid) return
    const publicUrl = `${window.location.origin}/p/${profileData.uuid}`
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(publicUrl)
      }
      setCopied(true)
      toast.success(t("cardEditor.linkCopied"))
      setTimeout(() => setCopied(false), 2500)
    } catch {
      toast.error(t("cardEditor.copyFailed"))
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="size-7 animate-spin text-ink-3" />
        <p>{t("cardEditor.loading")}</p>
      </div>
    )
  }

  if (!isSignedIn || !profileData) {
    return (
      <div className="page pt-8">
        <div className="mx-auto max-w-[620px]">
          {isSignedIn ? (
            <NoticeCard
              as="h1"
              icon={IdCard}
              title={t("cardEditor.noCardTitle")}
              text={t("cardEditor.noCardText")}
              action={<Button asChild><Link href="/wallet">{t("publicCard.createCard")}</Link></Button>}
            />
          ) : (
            <NoticeCard
              as="h1"
              icon={Lock}
              title={t("cardEditor.signInTitle")}
              text={t("cardEditor.signInText")}
              action={<Button asChild><Link href={withRedirectParam("/sign-in", currentUrl)}>{t("wallet.signIn")}</Link></Button>}
            />
          )}
        </div>
      </div>
    )
  }

  const publicUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/p/${profileData.uuid}`

  return (
    <div className="page">
      <div className="mx-auto max-w-[720px]">
        <PageHeader heading={t("cardEditor.title")} subHeading={t("cardEditor.lead")} />
        <div className="mb-7 flex gap-2">
          <Button variant="outline" onClick={handleCopyPublicLink}>
            {copied ? <Check /> : <Copy />}
            {copied ? t("cardEditor.copied") : t("cardEditor.copy")}
          </Button>
          <Button asChild variant="outline"><Link href={`/p/${profileData.uuid}`} target="_blank">{t("cardEditor.view")}</Link></Button>
        </div>

        <div className="flex flex-col gap-5">
          <Group title={t("cardEditor.about")}>
            <EditorField
              id="official-name"
              label={t("cardEditor.fullName")}
              hint={t("cardEditor.fullNameHint")}
            >
              <Input id="official-name" value={officialName} onChange={(e) => setOfficialName(e.target.value)} maxLength={50} disabled={isSaving} aria-describedby="official-name-hint" dir="auto" />
            </EditorField>
            <EditorField
              id="public-name"
              label={t("cardEditor.publicName")}
              hint={t("cardEditor.publicNameHint")}
            >
              <Input id="public-name" value={publicName} onChange={(e) => setPublicName(e.target.value)} maxLength={150} disabled={isSaving} aria-describedby="public-name-hint" dir="auto" />
            </EditorField>
            <EditorField id="bio" label={t("cardEditor.bio")}>
              <textarea
                id="bio"
                rows={3}
                value={profileData.bio || ""}
                placeholder={t("cardEditor.bioPlaceholder")}
                onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                className="w-full rounded-lg border border-input bg-card px-4 py-3 text-base leading-7 text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20 md:text-[15px]"
              />
            </EditorField>
          </Group>

          <Group title={t("cardEditor.visible")}>
            <div>
              {VISIBILITY.map(({ field, title, hint, fallback }) => (
                <label key={field} className="flex min-h-17 cursor-pointer items-center justify-between gap-4 border-t border-line py-3 first:border-t-0">
                  <span>
                    <b className="block leading-6 text-foreground">{t(title)}</b>
                    <span className="block text-[15px] leading-6">{t(hint)}</span>
                  </span>
                  <Switch checked={profileData.visibility?.[field] ?? fallback} onCheckedChange={() => handleToggleVisibility(field)} />
                </label>
              ))}
            </div>
          </Group>

          <Group
            title={t("publicCard.links")}
            action={
              <Button type="button" size="sm" variant="tonal" onClick={handleAddSocialLink}>
                <Plus />
                {t("cardEditor.addLink")}
              </Button>
            }
          >
            {(profileData.socialLinks || []).length === 0 ? (
              <p>{t("cardEditor.noLinks")}</p>
            ) : (
              <ul className="flex flex-col gap-6">
                {(profileData.socialLinks || []).map((link) => (
                  <li key={link.id} className="grid grid-cols-[1fr_auto] gap-2.5 sm:grid-cols-[auto_1fr_auto]">
                    <NativeSelect
                      aria-label={t("cardEditor.linkType")}
                      value={link.platform}
                      onChange={(e) => handleUpdateSocialLink(link.id, "platform", e.target.value as any)}
                    >
                      <NativeSelectOption value="linkedin">LinkedIn</NativeSelectOption>
                      <NativeSelectOption value="github">GitHub</NativeSelectOption>
                      <NativeSelectOption value="x">{t("publicCard.x")}</NativeSelectOption>
                      <NativeSelectOption value="instagram">Instagram</NativeSelectOption>
                      <NativeSelectOption value="telegram">Telegram</NativeSelectOption>
                      <NativeSelectOption value="discord">Discord</NativeSelectOption>
                      <NativeSelectOption value="website">{t("cardEditor.website")}</NativeSelectOption>
                    </NativeSelect>
                    <Input
                      aria-label={t("cardEditor.linkTitle")}
                      placeholder={t("cardEditor.linkTitlePlaceholder")}
                      value={link.label || ""}
                      onChange={(e) => handleUpdateSocialLink(link.id, "label", e.target.value)}
                      className="max-sm:order-1 max-sm:col-span-2"
                    />
                    <Button type="button" variant="ghost" aria-label={t("cardEditor.removeLink")} onClick={() => handleRemoveSocialLink(link.id)} className="h-12 w-12 px-0 text-red-ink hover:bg-red-soft hover:text-red-ink">
                      <Trash2 />
                    </Button>
                    <Input
                      aria-label={t("cardEditor.linkUrl")}
                      placeholder="https://..."
                      value={link.url}
                      dir="ltr"
                      onChange={(e) => handleUpdateSocialLink(link.id, "url", e.target.value)}
                      className="col-span-full truncate max-sm:order-2"
                    />
                  </li>
                ))}
              </ul>
            )}
          </Group>

          <Button type="button" size="lg" onClick={handleSave} disabled={isSaving || !officialName.trim() || !publicName.trim()} className="w-full sm:w-auto sm:min-w-52 sm:self-start">
            {isSaving ? <Loader2 className="animate-spin" /> : null}
            {isSaving ? t("cardEditor.saving") : t("cardEditor.save")}
          </Button>
        </div>
      </div>
    </div>
  )
}

const VISIBILITY = [
  { field: "showPhone", title: "cardEditor.phone", hint: "cardEditor.offByDefault", fallback: false },
  { field: "showEmail", title: "cardEditor.email", hint: "cardEditor.offByDefault", fallback: false },
  { field: "showAcademic", title: "cardEditor.academic", hint: "cardEditor.academicHint", fallback: true },
] as const

function Group({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-5 rounded-4xl bg-card p-5 shadow-card lg:p-7">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <h2 className="text-[22px] leading-8 font-extrabold text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function EditorField({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-[15px] font-bold text-foreground">{label}</Label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-sm leading-6">{hint}</p> : null}
    </div>
  )
}
