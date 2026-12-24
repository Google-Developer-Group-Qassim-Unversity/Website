"use client"

import { useQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Plus, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useApi } from "@/hooks/use-api"
import type { ApiProjectPerson } from "@/lib/api/types"

const MAX = 10

export function TeammatePicker({ eventId, value, onChange }: { /** Null once the event is gone: nobody can be added then, only removed. */ eventId: number | null; value: ApiProjectPerson[]; onChange: (people: ApiProjectPerson[]) => void }) {
  const { t } = useTranslation()
  const api = useApi()
  const [text, setText] = useState("")
  const [q, setQ] = useState("")
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 300)
    return () => clearTimeout(timer)
  }, [text])

  const { data: found } = useQuery({
    queryKey: ["projects", "teammates", eventId, q],
    queryFn: () => api.get<ApiProjectPerson[]>(`/projects/events/${eventId}/teammates?q=${encodeURIComponent(q)}`),
    enabled: eventId !== null && q.length >= 2,
  })
  const choices = found?.filter((person) => !value.some((chosen) => chosen.id === person.id))

  return (
    <>
      {value.length > 0 ? (
        <ul className="mb-2 flex flex-wrap gap-2">
          {value.map((person) => (
            <li key={person.id} className="inline-flex min-h-10 items-center gap-1 rounded-full bg-surface-2 ps-4 pe-1 text-[15px] font-bold text-foreground">
              <bdi>{person.name}</bdi>
              <button type="button" onClick={() => onChange(value.filter((other) => other !== person))} aria-label={t("projects.form.remove", { name: person.name })} className="grid size-8 cursor-pointer place-items-center rounded-full hover:bg-surface-3">
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {eventId !== null && value.length < MAX ? (
        <>
          <Input type="search" id="project-teammates" value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault() }} placeholder={t("projects.form.teammatesSearch")} aria-label={t("projects.form.teammatesSearch")} autoComplete="off" />
          {q.length >= 2 && choices ? (
            <ul className="mt-2 max-h-64 overflow-y-auto rounded-lg border border-line" aria-live="polite">
              {choices.length === 0 ? <li className="px-4 py-3 text-ink-3">{t("projects.form.teammatesNone")}</li> : choices.map((person) => (
                <li key={person.id} className="border-b border-line last:border-b-0">
                  <button type="button" onClick={() => { onChange([...value, person]); setText(""); setQ("") }} className="flex min-h-12 w-full cursor-pointer items-center gap-2 px-4 text-start font-bold text-foreground hover:bg-surface-2">
                    <Plus className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
                    <bdi>{person.name}</bdi>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
    </>
  )
}
