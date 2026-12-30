"use client"

import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Label } from "@/components/ui/label"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import type { ProjectType } from "@/lib/api/types"

const TYPES: ProjectType[] = ["software", "ai", "hardware", "design", "research", "other"]

export const NAME_MAX = 120

/** A field: its name, what to know before filling it, then the control. */
export function Field({ label, htmlFor, hint, optional, children }: { label: string; htmlFor?: string; hint?: string; optional?: boolean; children: React.ReactNode }) {
  const { t } = useTranslation()
  const name = <>{label}{optional ? <span className="ms-1.5 font-medium text-ink-3">{t("projects.form.optional")}</span> : null}</>
  return (
    <div className="min-w-0" role={htmlFor ? undefined : "group"} aria-label={htmlFor ? undefined : label}>
      {htmlFor ? <Label htmlFor={htmlFor} className="block text-[15px] leading-6 font-bold">{name}</Label> : <p className="text-[15px] leading-6 font-bold text-foreground">{name}</p>}
      {hint ? <p id={htmlFor ? `${htmlFor}-hint` : undefined} className="text-sm leading-6 text-ink-3">{hint}</p> : null}
      <div className="mt-1.5">{children}</div>
    </div>
  )
}

export function TypeSelect({ id, value, onChange }: { id: string; value: ProjectType; onChange: (type: ProjectType) => void }) {
  const { t } = useTranslation()
  return (
    <NativeSelect id={id} value={value} onChange={(event) => onChange(event.target.value as ProjectType)}>
      {TYPES.map((type) => <NativeSelectOption key={type} value={type}>{t(`projects.type.${type}`)}</NativeSelectOption>)}
    </NativeSelect>
  )
}
