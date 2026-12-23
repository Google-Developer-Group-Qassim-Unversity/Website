"use client"

import { useTranslation } from "react-i18next"
import { LANGUAGE_COOKIE, LANGUAGE_COOKIE_MAX_AGE } from "@/lib/language-param"

/** Switches between Arabic and English. The cookie drives server-rendered text, so the page reloads. */
export function useSwitchLanguage() {
  const { i18n } = useTranslation()
  return () => {
    const next = i18n.language === "en" ? "ar" : "en"
    document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=${LANGUAGE_COOKIE_MAX_AGE}; SameSite=Lax`
    window.location.reload()
  }
}
