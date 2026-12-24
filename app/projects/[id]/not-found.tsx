import Link from "next/link"
import { SearchX } from "lucide-react"
import { NoticeCard } from "@/components/notice-card"
import { Button } from "@/components/ui/button"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"

export default async function ProjectNotFound() {
  const lang = await getLanguageFromCookies()
  const t = (key: string) => getTranslation(lang, key)
  return (
    <div className="page pt-4 lg:pt-14">
      <NoticeCard as="h1" icon={SearchX} title={t("projects.view.notFoundTitle")} text={t("projects.view.notFoundText")} action={<Button asChild><Link href="/projects">{t("projects.view.toGallery")}</Link></Button>} />
    </div>
  )
}
