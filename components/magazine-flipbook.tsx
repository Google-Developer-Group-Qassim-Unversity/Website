"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Loader2, Maximize, Minimize, ZoomIn, ZoomOut } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Flipbook, visiblePages, type FlipbookView } from "@/lib/flipbook"
import type { MagazineBook } from "@/lib/magazines"
import { cn } from "@/lib/utils"
import "@/lib/i18n-client"

interface MagazineFlipbookProps {
  title: string
  book: MagazineBook
}

export function MagazineFlipbook({ title, book }: MagazineFlipbookProps) {
  const { t } = useTranslation()
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const flipbookRef = useRef<Flipbook | null>(null)
  const [view, setView] = useState<FlipbookView | null>(null)
  const [expanded, setExpanded] = useState(false)

  const rtl = book.direction === "rtl"
  const count = book.pages.length

  useEffect(() => {
    const flipbook = new Flipbook(stageRef.current!, {
      pages: book.pages.map((page, index) => ({
        ...page,
        alt: t("magazines.reader.page", { page: index + 1, count }),
      })),
      direction: book.direction,
      ratio: book.ratio,
      onChange: setView,
    })
    flipbookRef.current = flipbook
    void flipbook.open()
    return () => {
      flipbookRef.current = null
      flipbook.destroy()
    }
  }, [book, count, t])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if ((event.target as HTMLElement).closest("input, textarea, select, [role=dialog], [role=menu]")) return
      if (event.key === "ArrowLeft") rtl ? flipbookRef.current?.next() : flipbookRef.current?.previous()
      else if (event.key === "ArrowRight") rtl ? flipbookRef.current?.previous() : flipbookRef.current?.next()
      else if (event.key === "Escape") setExpanded(false)
    }
    // Leaving full screen with the browser's own control has to bring the page back too.
    function onFullscreenChange() {
      if (!document.fullscreenElement) setExpanded(false)
    }
    window.addEventListener("keydown", onKeyDown)
    document.addEventListener("fullscreenchange", onFullscreenChange)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("fullscreenchange", onFullscreenChange)
    }
  }, [rtl])

  function toggleExpanded() {
    if (expanded) {
      if (document.fullscreenElement) void document.exitFullscreen()
      setExpanded(false)
      return
    }
    setExpanded(true)
    // An iPhone has no full screen for pages. There, covering the window is as far as it goes.
    rootRef.current?.requestFullscreen?.().catch(() => {})
  }

  const [first, last] = view ? visiblePages(view.page, count, view.spread) : [1, 1]
  const ZoomIcon = view?.zoomed ? ZoomOut : ZoomIn
  const ExpandIcon = expanded ? Minimize : Maximize
  const PreviousIcon = rtl ? ChevronRight : ChevronLeft
  const NextIcon = rtl ? ChevronLeft : ChevronRight

  return (
    <section
      ref={rootRef}
      aria-label={title}
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-hidden bg-surface-2",
        expanded ? "fixed inset-0 z-50" : "relative rounded-3xl shadow-card",
      )}
    >
      <div
        ref={stageRef}
        className="flipbook relative min-h-0 flex-1 p-3 sm:px-6 sm:pt-5 sm:pb-2"
        aria-busy={view === null}
      />
      {view === null ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <Loader2 className="size-7 animate-spin text-ink-3" />
          <p>{t("magazines.reader.loading")}</p>
        </div>
      ) : null}
      <div className="relative z-10 grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-1.5 sm:h-16 sm:px-3">
        <span />
        {/* The arrows follow the magazine, not the interface: in an Arabic issue the next page is on the left. */}
        <div dir={book.direction} className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            disabled={first === 1}
            className="disabled:bg-transparent disabled:opacity-40"
            aria-label={t("magazines.reader.previous")}
            onClick={() => flipbookRef.current?.previous()}
          >
            <PreviousIcon className="size-6" />
          </Button>
          <p className="min-w-20 text-center text-[15px] font-bold text-foreground tabular-nums" aria-live="polite">
            <bdi dir="ltr">
              {first === last ? first : `${first}-${last}`} / {count}
            </bdi>
          </p>
          <Button
            variant="ghost"
            size="icon"
            disabled={last === count}
            className="disabled:bg-transparent disabled:opacity-40"
            aria-label={t("magazines.reader.next")}
            onClick={() => flipbookRef.current?.next()}
          >
            <NextIcon className="size-6" />
          </Button>
        </div>
        <div className="flex justify-end">
          <Button
            variant="ghost"
            size="icon"
            aria-label={t(view?.zoomed ? "magazines.reader.zoomOut" : "magazines.reader.zoomIn")}
            onClick={() => flipbookRef.current?.toggleZoom()}
          >
            <ZoomIcon className="size-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t(expanded ? "magazines.reader.exitFullScreen" : "magazines.reader.fullScreen")}
            onClick={toggleExpanded}
          >
            <ExpandIcon className="size-5" />
          </Button>
        </div>
      </div>
    </section>
  )
}
