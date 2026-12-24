"use client"

import { useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"

/** The write-up. The server has already cleaned the HTML; this adds a copy button to each block of code. */
export function ProjectText({ html }: { html: string }) {
  const { t } = useTranslation()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const undo = [...(ref.current?.querySelectorAll("pre") ?? [])].map((pre) => {
      const box = document.createElement("div")
      box.className = "code-block"
      const button = document.createElement("button")
      button.type = "button"
      button.textContent = t("projects.view.copy")
      let timer: ReturnType<typeof setTimeout>
      button.onclick = async () => {
        await navigator.clipboard.writeText(pre.textContent ?? "").catch(() => {})
        button.textContent = t("projects.view.copied")
        clearTimeout(timer)
        timer = setTimeout(() => { button.textContent = t("projects.view.copy") }, 2000)
      }
      pre.tabIndex = 0
      pre.replaceWith(box)
      box.append(pre, button)
      return () => {
        clearTimeout(timer)
        box.replaceWith(pre)
      }
    })
    return () => undo.forEach((restore) => restore())
  }, [html, t])

  return <div ref={ref} className="write-up" dangerouslySetInnerHTML={{ __html: html }} />
}
