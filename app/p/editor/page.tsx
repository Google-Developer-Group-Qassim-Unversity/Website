"use client"

import { useEffect, useState } from "react"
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
          major: prof.major || data.uni_college || "علوم حاسب",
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
      toast.error("يرجى إدخال الاسم الكامل والاسم العام")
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
        throw new Error(message || "تعذر حفظ الملف الشخصي")
      }

      const saved = await res.json()
      setOfficialName(saved.official_name)
      setPublicName(saved.public_name)
      router.refresh()
      toast.success("تم حفظ تعديلاتك")
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "حدث خطأ أثناء حفظ التعديلات")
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
      toast.success("تم نسخ رابط صفحتك")
      setTimeout(() => setCopied(false), 2500)
    } catch {
      toast.error("تعذر نسخ الرابط")
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3" dir="rtl">
        <Loader2 className="size-7 animate-spin text-ink-3" />
        <p>جاري تحميل ملفك...</p>
      </div>
    )
  }

  if (!isSignedIn || !profileData) {
    return (
      <div className="page pt-8" dir="rtl">
        <div className="mx-auto max-w-[620px]">
          {isSignedIn ? (
            <NoticeCard
              as="h1"
              icon={IdCard}
              title="ما عندك بطاقة عضوية للحين"
              text="أنشئ بطاقتك أول، وبعدها تتفعل صفحتك الشخصية."
              action={<Button asChild><Link href="/wallet">أنشئ بطاقتك</Link></Button>}
            />
          ) : (
            <NoticeCard
              as="h1"
              icon={Lock}
              title="سجّل دخولك أول"
              text="ادخل بحسابك عشان تعدل روابطك وخصوصية ملفك."
              action={<Button asChild><Link href={withRedirectParam("/sign-in", currentUrl)}>تسجيل الدخول</Link></Button>}
            />
          )}
        </div>
      </div>
    )
  }

  const publicUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/p/${profileData.uuid}`

  return (
    <div className="page" dir="rtl" lang="ar">
      <div className="mx-auto max-w-[720px]">
        <PageHeader heading="صفحتك العامة" subHeading="عدّل روابطك ونبذتك، واختر اللي يظهر للناس." />
        <div className="mb-7 flex gap-2">
          <Button variant="outline" onClick={handleCopyPublicLink}>
            {copied ? <Check /> : <Copy />}
            {copied ? "انتسخ" : "انسخ الرابط"}
          </Button>
          <Button asChild variant="outline"><Link href={`/p/${profileData.uuid}`} target="_blank">شوف صفحتك</Link></Button>
        </div>

        <div className="flex flex-col gap-5">
          <Group title="بياناتك">
            <EditorField
              id="official-name"
              label="الاسم الكامل"
              hint="للشهادات والإدارة. ما يشوفه إلا أنت والإداريين المصرح لهم."
            >
              <Input id="official-name" value={officialName} onChange={(e) => setOfficialName(e.target.value)} maxLength={50} disabled={isSaving} aria-describedby="official-name-hint" dir="auto" />
            </EditorField>
            <EditorField
              id="public-name"
              label="الاسم العام"
              hint="يظهر في المتصدرين وهيكلة النادي وصفحتك العامة. تغييره ما يغير الاسم على بطاقة المحفظة."
            >
              <Input id="public-name" value={publicName} onChange={(e) => setPublicName(e.target.value)} maxLength={150} disabled={isSaving} aria-describedby="public-name-hint" dir="auto" />
            </EditorField>
            <EditorField id="bio" label="نبذة عنك">
              <textarea
                id="bio"
                rows={3}
                value={profileData.bio || ""}
                placeholder="اكتب نبذة قصيرة عن اهتماماتك أو مجالك"
                onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                className="w-full rounded-lg border border-input bg-card px-4 py-3 text-base leading-7 text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-ring/20 md:text-[15px]"
              />
            </EditorField>
          </Group>

          <Group title="اللي يظهر للناس">
            <div>
              {VISIBILITY.map(({ field, title, hint, fallback }) => (
                <label key={field} className="flex min-h-17 cursor-pointer items-center justify-between gap-4 border-t border-line py-3 first:border-t-0">
                  <span>
                    <b className="block leading-6 text-foreground">{title}</b>
                    <span className="block text-[15px] leading-6">{hint}</span>
                  </span>
                  <Switch checked={profileData.visibility?.[field] ?? fallback} onCheckedChange={() => handleToggleVisibility(field)} />
                </label>
              ))}
            </div>
          </Group>

          <Group
            title="الروابط"
            action={
              <Button type="button" size="sm" variant="tonal" onClick={handleAddSocialLink}>
                <Plus />
                أضف رابط
              </Button>
            }
          >
            {(profileData.socialLinks || []).length === 0 ? (
              <p>ما أضفت روابط للحين.</p>
            ) : (
              <ul className="flex flex-col gap-6">
                {(profileData.socialLinks || []).map((link) => (
                  <li key={link.id} className="grid grid-cols-[1fr_auto] gap-2.5 sm:grid-cols-[auto_1fr_auto]">
                    <NativeSelect
                      aria-label="نوع الرابط"
                      value={link.platform}
                      onChange={(e) => handleUpdateSocialLink(link.id, "platform", e.target.value as any)}
                    >
                      <NativeSelectOption value="linkedin">LinkedIn</NativeSelectOption>
                      <NativeSelectOption value="github">GitHub</NativeSelectOption>
                      <NativeSelectOption value="x">X (تويتر)</NativeSelectOption>
                      <NativeSelectOption value="instagram">Instagram</NativeSelectOption>
                      <NativeSelectOption value="telegram">Telegram</NativeSelectOption>
                      <NativeSelectOption value="discord">Discord</NativeSelectOption>
                      <NativeSelectOption value="website">موقع شخصي</NativeSelectOption>
                    </NativeSelect>
                    <Input
                      aria-label="عنوان الرابط"
                      placeholder="عنوان الرابط (اختياري)"
                      value={link.label || ""}
                      onChange={(e) => handleUpdateSocialLink(link.id, "label", e.target.value)}
                      className="max-sm:order-1 max-sm:col-span-2"
                    />
                    <Button type="button" variant="ghost" aria-label="احذف الرابط" onClick={() => handleRemoveSocialLink(link.id)} className="h-12 w-12 px-0 text-red-ink hover:bg-red-soft hover:text-red-ink">
                      <Trash2 />
                    </Button>
                    <Input
                      aria-label="الرابط"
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
            {isSaving ? "جاري الحفظ..." : "احفظ التعديلات"}
          </Button>
        </div>
      </div>
    </div>
  )
}

const VISIBILITY = [
  { field: "showPhone", title: "رقم الجوال", hint: "ما يظهر إلا إذا فعلته", fallback: false },
  { field: "showEmail", title: "البريد الإلكتروني", hint: "ما يظهر إلا إذا فعلته", fallback: false },
  { field: "showAcademic", title: "الكلية والمستوى", hint: "تظهر تحت اسمك", fallback: true },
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
