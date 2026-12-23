import { getLanguageFromCookies, isRTL } from "@/lib/server-i18n"
import { StatsPageContent } from "@/components/stats-sections/stats-page-content"

export const metadata = {
  title: "Season in Review",
  description: "A look back at two incredible semesters of achievements, growth, and community",
  alternates: {
    canonical: "/stats",
  },
}

export default async function StatsPage() {
  const lang = await getLanguageFromCookies()
  const rtl = isRTL(lang)

  return (
    <div className={`min-h-screen  text-foreground ${rtl ? 'rtl' : 'ltr'}`}>
      <StatsPageContent lang={lang} />
    </div>
  )
}