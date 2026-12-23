"use client"

import { BookOpen, CircleAlert } from "lucide-react"
import { MagazineCard } from "@/components/magazine-card"
import { NoticeCard } from "@/components/notice-card"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useMagazines } from "@/hooks/queries/use-magazines"
import { toMagazine } from "@/lib/magazines"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"

export function MagazinesContent() {
  const { t } = useTranslation()
  const { data: apiMagazines, isPending, isError, isFetching, refetch } = useMagazines()
  const magazines = (apiMagazines ?? []).map(toMagazine)

  return (
    <>
      <PageHeader heading={t("magazines.heading")} />
      {isPending ? (
        <div
          className="grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10"
          aria-busy="true"
        >
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[17/22] w-full rounded-[22px]" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      ) : isError && !apiMagazines ? (
        <NoticeCard
          icon={CircleAlert}
          title={t("magazines.loadError.title")}
          text={t("magazines.loadError.desc")}
          action={
            <Button variant="secondary" onClick={() => void refetch()} disabled={isFetching}>
              {t("magazines.loadError.retry")}
            </Button>
          }
        />
      ) : magazines.length === 0 ? (
        <NoticeCard icon={BookOpen} title={t("magazines.noMagazines.title")} text={t("magazines.noMagazines.desc")} />
      ) : (
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-10">
          {magazines.map((magazine) => (
            <MagazineCard key={magazine.id} magazine={magazine} />
          ))}
        </div>
      )}
    </>
  )
}
