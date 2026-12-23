"use client"

import { useMembers } from "@/hooks/queries/use-members"
import { useEvents } from "@/hooks/queries/use-events"
import { countAr } from "@/lib/event-dates"
import type { Language } from "@/lib/translations"

/** The number leads its words: "1,284 عضو". */
function Count({ text }: { text: string }) {
  const space = text.indexOf(" ")
  return <><b className="font-black text-foreground">{text.slice(0, space)}</b>{text.slice(space)}</>
}

/** How big the club is, in one sentence. */
export function StatsSection({ lang, departments }: { lang: Language; departments: number }) {
  const { data: members = [] } = useMembers()
  const { data: events = [] } = useEvents()
  if (members.length === 0 || events.length === 0 || departments === 0) return null

  return (
    <p className="mx-auto mb-7 max-w-[20ch] text-[clamp(28px,4.4vw,56px)] leading-[1.4] font-extrabold text-balance text-ink-3 ltr:tracking-tight">
      {lang === "ar" ? (
        <><Count text={countAr(members.length, "أعضاء", "عضو")} /> في <Count text={countAr(departments, "أقسام", "قسم")} />، سوّوا <Count text={countAr(events.length, "فعاليات", "فعالية")} />.</>
      ) : (
        <><Count text={`${members.length.toLocaleString("en-US")} members`} /> in <Count text={`${departments} departments`} /> ran <Count text={`${events.length.toLocaleString("en-US")} events`} />.</>
      )}
    </p>
  )
}
