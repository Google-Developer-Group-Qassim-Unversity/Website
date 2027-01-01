"use client"

import { useTheme } from "next-themes"
import { useTranslation } from "react-i18next"
import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import "@/lib/i18n-client"

/** Dark or light, in one press. Going back to what the device uses follows the device again. */
export function ThemeSwitch({ className }: { className?: string }) {
  const { t } = useTranslation()
  const { resolvedTheme, systemTheme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      aria-label={t("theme.label")}
      title={t("theme.label")}
      onClick={() => {
        const next = resolvedTheme === "dark" ? "light" : "dark"
        setTheme(next === systemTheme ? "system" : next)
      }}
    >
      {/* The server doesn't know the theme, so CSS picks the icon. */}
      <Sun className="hidden size-5 dark:block" />
      <Moon className="size-5 dark:hidden" />
    </Button>
  )
}
