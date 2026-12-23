"use client"

import { Share2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"

/** Opens the phone's share sheet, or copies the link where there isn't one. */
export function ShareButton({ title, label, copiedLabel, className }: { title: string; label: string; copiedLabel: string; className?: string }) {
  const share = async () => {
    const url = window.location.origin + window.location.pathname
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
      } else {
        await navigator.clipboard.writeText(url)
        toast.success(copiedLabel)
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(url)
    }
  }
  return (
    <Button type="button" variant="outline" size="lg" onClick={share} aria-label={label} className={className}>
      <Share2 />
      <span className="max-md:sr-only">{label}</span>
    </Button>
  )
}
