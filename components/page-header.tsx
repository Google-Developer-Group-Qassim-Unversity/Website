import { cn } from "@/lib/utils"

/** The top of a page: its name in the biggest type on it, a line under it, and what acts on the whole page. */
export function PageHeader({ heading, subHeading, children }: { heading: React.ReactNode; subHeading?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end gap-x-5 gap-y-4 pt-2 pb-5 lg:pt-11 lg:pb-7">
      {/* With only a name in it, what acts on the page fits beside it on a phone too. */}
      <div className={cn("min-w-0", subHeading ? "flex-1 basis-72" : "flex-auto")}>
        <h1 className="text-[38px] leading-tight font-black text-balance text-foreground ltr:tracking-tight lg:text-[clamp(38px,5vw,64px)]">{heading}</h1>
        {subHeading ? <p className="mt-1 max-w-[62ch] text-[17px] leading-7 text-ink-2">{subHeading}</p> : null}
      </div>
      {children}
    </header>
  )
}
