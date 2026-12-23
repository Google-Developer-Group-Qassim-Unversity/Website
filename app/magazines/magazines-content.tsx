"use client"

import { AlertCircle, BookOpen } from "lucide-react"
import { MagazineCard } from "@/components/magazine-card"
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
      <div className="mb-12">
        <div className="text-center">
          <div className="flex items-center justify-center flex-col md:flex-row gap-4 mb-6">
            <div className="relative">
              <div className="w-16 h-16 bg-blue rounded-lg flex items-center justify-center">
                <BookOpen className="h-8 w-8 text-primary-foreground" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">
              {t("magazines.heading")}
            </h1>
          </div>
        </div>
      </div>

      {isPending ? (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="bg-card border border-line rounded-lg overflow-hidden p-4 space-y-4">
              <Skeleton className="aspect-[255/330] w-full rounded-md" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      ) : isError && !apiMagazines ? (
        <div className="bg-card rounded-lg p-12 text-center border border-line space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-foreground">
              {t("magazines.loadError.title")}
            </h3>
            <p className="text-ink-2 max-w-md mx-auto">
              {t("magazines.loadError.desc")}
            </p>
          </div>
          <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
            {t("magazines.loadError.retry")}
          </Button>
        </div>
      ) : magazines.length === 0 ? (
        <div className="bg-card rounded-lg p-12 text-center border border-line">
          <BookOpen className="h-16 w-16 text-ink-3 mx-auto mb-6" />
          <h3 className="text-xl font-semibold text-foreground mb-3">
            {t("magazines.noMagazines.title")}
          </h3>
          <p className="text-ink-2 max-w-md mx-auto">
            {t("magazines.noMagazines.desc")}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {magazines.map((magazine) => (
            <MagazineCard key={magazine.id} magazine={magazine} />
          ))}
        </div>
      )}
    </>
  )
}
