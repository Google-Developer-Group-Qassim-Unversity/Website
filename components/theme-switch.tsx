"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import { useTranslation } from "react-i18next"
import { Monitor, Moon, Sun } from "lucide-react"
import { Segmented } from "@/components/ui/segmented"
import "@/lib/i18n-client"

const THEMES = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const

export function ThemeSwitch() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  // The server doesn't know the choice, so nothing is marked until the browser reads it.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <Segmented
      label={t("theme.label")}
      value={mounted ? (theme as (typeof THEMES)[number]["value"]) : undefined}
      onChange={setTheme}
      options={THEMES.map(({ value, icon: Icon }) => ({ value, label: <><Icon className="size-4.5" aria-hidden="true" />{t(`theme.${value}`)}</> }))}
      className="w-full max-w-85"
    />
  )
}
