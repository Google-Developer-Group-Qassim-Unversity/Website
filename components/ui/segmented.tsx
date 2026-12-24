import type React from "react"
import { cn } from "@/lib/utils"

/** A few choices side by side with one of them on. For switching what a part of the page shows, not for navigation. */
export function Segmented<T extends string>({ label, value, onChange, options, className }: {
  label: string
  /** Undefined until it is known, and then no choice is on. */
  value: T | undefined
  onChange: (value: T) => void
  options: { value: T; label: React.ReactNode }[]
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cn("grid h-12 pointer-coarse:h-13 auto-cols-fr grid-flow-col gap-1 rounded-[18px] bg-surface-3 p-1 dark:bg-surface-2", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "flex cursor-pointer items-center justify-center gap-2 rounded-[14px] px-4 text-[15px] font-bold whitespace-nowrap outline-none transition-colors focus-visible:outline-2 focus-visible:outline-ring",
            value === option.value ? "bg-card text-foreground shadow-card dark:bg-surface-3" : "text-ink-2 hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
