import { HydrationBoundary, dehydrate } from "@tanstack/react-query"
import { getQueryClient } from "@/lib/query-client"
import { magazinesQuery } from "@/lib/queries"
import { getLanguageFromCookies, isRTL } from "@/lib/server-i18n"
import { MagazinesContent } from "./magazines-content"

export default async function MagazinesPage() {
  const lang = await getLanguageFromCookies()
  const rtl = isRTL(lang)

  const queryClient = getQueryClient()
  await queryClient.prefetchQuery(magazinesQuery())

  return (
    <div className={`min-h-screen bg-white text-slate-800 ${rtl ? "rtl" : "ltr"}`}>
      <div className="container mx-auto px-4 py-8">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <MagazinesContent />
        </HydrationBoundary>
      </div>
    </div>
  )
}
