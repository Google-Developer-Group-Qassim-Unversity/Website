import type { LucideIcon } from "lucide-react"

/** One calm card for a place with nothing in it yet: what is missing, and what to expect. */
export function NoticeCard({ icon: Icon, title, text, action, as: Title = "h2" }: { icon: LucideIcon; title: string; text?: string; action?: React.ReactNode; as?: "h1" | "h2" | "h3" }) {
  return (
    <div className="flex flex-wrap items-center gap-4.5 rounded-3xl bg-card px-5 py-5 shadow-card md:px-6">
      <span className="grid size-14 shrink-0 place-items-center rounded-[20px] bg-yellow-soft text-yellow-ink">
        <Icon className="size-6.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 basis-48">
        <Title className="text-xl leading-7 font-extrabold text-foreground">{title}</Title>
        {text ? <p>{text}</p> : null}
      </div>
      {action}
    </div>
  )
}
