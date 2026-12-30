"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState, useTransition } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import type { ApiProjectFilters } from "@/lib/api/types"
import { galleryHref, type GalleryFilters } from "@/lib/projects"
import { cn } from "@/lib/utils"

/** The wall's search and filters. They live in the address, so a filtered wall can be shared. */
export function ProjectFilters({ options, filters }: { options: ApiProjectFilters; filters: GalleryFilters }) {
  const { t, i18n } = useTranslation()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [q, setQ] = useState(filters.q ?? "")
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  // A changed filter starts from the first page.
  const go = (change: GalleryFilters) => {
    clearTimeout(timer.current)
    startTransition(() => router.replace(galleryHref({ ...filters, q: q.trim() || undefined, ...change, page: undefined }), { scroll: false }))
  }
  const search = (value: string) => {
    setQ(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => go({ q: value.trim() || undefined }), 350)
  }
  const pick = (key: "event" | "department" | "year") => (event: React.ChangeEvent<HTMLSelectElement>) =>
    go({ [key]: event.target.value ? Number(event.target.value) : undefined })

  return (
    <form
      role="search"
      onSubmit={(event) => { event.preventDefault(); go({}) }}
      aria-busy={isPending}
      className={cn("mb-4 grid grid-cols-2 gap-2.5 transition-opacity lg:mb-5 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]", isPending && "opacity-60")}
    >
      <div className="relative max-lg:col-span-2">
        <Search className="pointer-events-none absolute start-4 top-1/2 size-4.5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
        <Input type="search" value={q} maxLength={100} onChange={(event) => search(event.target.value)} aria-label={t("projects.search")} placeholder={t("projects.search")} className="ps-11" />
      </div>
      <div className="max-lg:col-span-2">
        <NativeSelect aria-label={t("projects.new.event")} value={filters.event ?? ""} onChange={pick("event")}>
          <NativeSelectOption value="">{t("projects.allEvents")}</NativeSelectOption>
          {options.events.map((event) => <NativeSelectOption key={event.id} value={event.id}>{event.name}</NativeSelectOption>)}
        </NativeSelect>
      </div>
      <NativeSelect aria-label={t("projects.allDepartments")} value={filters.department ?? ""} onChange={pick("department")}>
        <NativeSelectOption value="">{t("projects.allDepartments")}</NativeSelectOption>
        {options.departments.map((department) => (
          <NativeSelectOption key={department.id} value={department.id}>{(i18n.language === "ar" && department.ar_name) || department.name}</NativeSelectOption>
        ))}
      </NativeSelect>
      <NativeSelect aria-label={t("projects.allYears")} value={filters.year ?? ""} onChange={pick("year")}>
        <NativeSelectOption value="">{t("projects.allYears")}</NativeSelectOption>
        {options.years.map((year) => <NativeSelectOption key={year} value={year}>{year}</NativeSelectOption>)}
      </NativeSelect>
    </form>
  )
}
