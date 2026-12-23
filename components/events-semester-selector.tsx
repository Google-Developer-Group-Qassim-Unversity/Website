"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { useTransition } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface EventsSemesterSelectorProps {
  currentSemester: number | null
  availableSemesters: number[]
}

export function EventsSemesterSelector({ currentSemester, availableSemesters }: EventsSemesterSelectorProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const { t, i18n } = useTranslation()
  const rtl = i18n.language === "ar"

  const options = [
    { value: null as number | null, labelKey: "semester.all" },
    ...availableSemesters.map((sem) => ({ value: sem as number | null, labelKey: String(sem) })),
  ]

  const handleChange = (value: string) => {
    const semester = value === "all" ? null : Number(value)
    const params = new URLSearchParams(searchParams.toString())

    if (semester === null) {
      params.delete("semester")
    } else {
      params.set("semester", String(semester))
    }

    const qs = params.toString()
    startTransition(() => {
      router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false })
    })
  }

  const displayValue = currentSemester === null ? "all" : String(currentSemester)

  return (
    <div className={`flex items-center gap-2 ${rtl ? "mr-auto" : "ml-auto"}`}>
      <label className="text-sm font-medium text-ink-2">
        {t("semester.label")}
      </label>
      <Select
        value={displayValue}
        onValueChange={handleChange}
        disabled={isPending}
        dir={rtl ? "rtl" : "ltr"}
      >
        <SelectTrigger className="w-[120px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.labelKey}
              value={option.value === null ? "all" : String(option.value)}
            >
              {option.value === null ? t(option.labelKey) : option.labelKey}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
