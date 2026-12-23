import { HydrationBoundary, dehydrate } from "@tanstack/react-query"
import { getQueryClient } from "@/lib/query-client"
import { magazinesQuery } from "@/lib/queries"
import { MagazinesContent } from "./magazines-content"

export default async function MagazinesPage() {
  const queryClient = getQueryClient()
  await queryClient.prefetchQuery(magazinesQuery())

  return (
    <div className="page py-4 lg:py-8">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <MagazinesContent />
      </HydrationBoundary>
    </div>
  )
}
