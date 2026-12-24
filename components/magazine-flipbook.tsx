"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Flipbook, fitPages, MAX_ZOOM, MIN_ZOOM, visiblePages, type FlipbookView } from "@/lib/flipbook"
import type { MagazineBook } from "@/lib/magazines"
import { cn } from "@/lib/utils"
import "@/lib/i18n-client"

interface MagazineFlipbookProps {
  title: string
  book: MagazineBook
  downloadUrl: string | null
}

/** The controls move beside the book, and give it their height, when this much is free on each side. */
const GUTTER_PX = 140
const ZOOM_STEP = 1.4

export function MagazineFlipbook({ title, book, downloadUrl }: MagazineFlipbookProps) {
  const { t } = useTranslation()
  const rootRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const flipbookRef = useRef<Flipbook | null>(null)
  const [view, setView] = useState<FlipbookView | null>(null)
  const [gutter, setGutter] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [muted, setMuted] = useState(false)

  const rtl = book.direction === "rtl"
  const count = book.pages.length
  const beside = gutter >= GUTTER_PX

  useLayoutEffect(() => {
    const root = rootRef.current!
    function measure() {
      const top = parseFloat(getComputedStyle(root).getPropertyValue("--bar"))
      const { clientWidth: width, clientHeight: height } = root
      const fit = fitPages(width - 24, height - top - 24, book.ratio)
      setGutter(fit.spread ? Math.floor(width / 2 - fit.pageWidth) : 0)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [book.ratio, expanded])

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
    setMuted(flipbook.sounds.muted)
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

  function toggleMuted() {
    const sounds = flipbookRef.current?.sounds
    if (!sounds) return
    sounds.muted = !muted
    setMuted(!muted)
  }

  const [first, last] = view ? visiblePages(view.page, count, view.spread) : [1, 1]
  const zoom = view?.zoom ?? 1

  const previous = (
    <ToolButton
      icon={rtl ? ChevronRight : ChevronLeft}
      label={t("magazines.reader.previous")}
      disabled={first === 1}
      onClick={() => flipbookRef.current?.previous()}
      className={cn("[&_svg]:size-6", beside && zoom > 1 && "bg-card shadow-card")}
    />
  )
  const next = (
    <ToolButton
      icon={rtl ? ChevronLeft : ChevronRight}
      label={t("magazines.reader.next")}
      disabled={last === count}
      onClick={() => flipbookRef.current?.next()}
      className={cn("[&_svg]:size-6", beside && zoom > 1 && "bg-card shadow-card")}
    />
  )
  const counter = (
    <p className="min-w-20 text-center text-[15px] font-bold text-foreground tabular-nums" aria-live="polite">
      <bdi dir="ltr">
        {first === last ? first : `${first}-${last}`} / {count}
      </bdi>
    </p>
  )
  const zoomTools = (
    <>
      <ToolButton
        icon={ZoomOut}
        label={t("magazines.reader.zoomOut")}
        disabled={zoom <= MIN_ZOOM}
        onClick={() => flipbookRef.current?.zoomBy(1 / ZOOM_STEP)}
      />
      <ToolButton
        icon={ZoomIn}
        label={t("magazines.reader.zoomIn")}
        disabled={zoom >= MAX_ZOOM}
        onClick={() => flipbookRef.current?.zoomBy(ZOOM_STEP)}
      />
    </>
  )
  const screenTools = (
    <>
      <ToolButton
        icon={muted ? VolumeX : Volume2}
        label={t(muted ? "magazines.reader.unmute" : "magazines.reader.mute")}
        onClick={toggleMuted}
      />
      <ToolButton
        icon={expanded ? Minimize : Maximize}
        label={t(expanded ? "magazines.reader.exitFullScreen" : "magazines.reader.fullScreen")}
        onClick={toggleExpanded}
      />
    </>
  )
  const back = (
    <Button asChild variant="ghost" className={cn("max-sm:w-11 max-sm:px-0", beside ? "-ms-3 px-3" : "-ms-2")}>
      <Link href="/magazines" aria-label={t("magazines.reader.backToMagazines")}>
        <ArrowRight className="size-5 ltr:-scale-x-100" />
        <span className="max-sm:hidden">{t("magazines.reader.backToMagazines")}</span>
      </Link>
    </Button>
  )
  const heading = (
    <h1
      className={cn(
        "text-lg font-extrabold text-foreground",
        beside ? "line-clamp-4 leading-7 text-balance" : "min-w-0 flex-1 truncate lg:text-xl",
      )}
    >
      <bdi>{title}</bdi>
    </h1>
  )
  const download = downloadUrl ? (
    <Button asChild variant="outline" size="sm">
      <a
        href={downloadUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t("magazines.download")} ${title}`}
      >
        <Download className="size-4" />
        <span className="max-sm:hidden">{t("magazines.download")}</span>
      </a>
    </Button>
  ) : null

  return (
    // `--bar` is the site's bar, which floats over the reader on large screens. On phones the
    // reader fills what the bar leaves.
    <section
      ref={rootRef}
      aria-label={title}
      className={cn(
        "overflow-hidden",
        expanded
          ? "fixed inset-0 z-50 bg-background [--bar:0px]"
          : "relative h-[calc(100dvh-4rem)] min-h-100 [--bar:0px] lg:-mt-[5.125rem] lg:h-dvh lg:[--bar:82px]",
      )}
      style={{ "--gutter": `${gutter}px` } as React.CSSProperties}
    >
      <div
        ref={stageRef}
        className={cn(
          "flipbook absolute inset-0 px-2 sm:px-3",
          beside ? "pt-[calc(var(--bar)+12px)] pb-3" : "pt-[calc(var(--bar)+3.25rem)] pb-[calc(4.25rem+env(safe-area-inset-bottom))]",
        )}
        aria-busy={view === null}
      />
      {view === null ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3">
          <Loader2 className="size-7 animate-spin text-ink-3" />
          <p>{t("magazines.reader.loading")}</p>
        </div>
      ) : null}

      {beside ? (
        <>
          <div
            className={cn(
              "absolute start-0 top-[calc(var(--bar)+12px)] flex w-(--gutter) flex-col items-start gap-2 px-5 transition-opacity",
              zoom > 1 && "pointer-events-none opacity-0",
            )}
          >
            {back}
            {heading}
            {download}
          </div>
          <div className="absolute end-4 top-[calc(var(--bar)+12px)] flex flex-col rounded-3xl bg-card shadow-card">
            {screenTools}
            {zoomTools}
          </div>
          {/* The arrows follow the magazine, not the interface: in an Arabic issue the next page is on the left. */}
          <div dir={book.direction}>
            <div className="absolute start-0 bottom-6 flex w-(--gutter) justify-end px-3">{previous}</div>
            <div className="absolute end-0 bottom-6 flex w-(--gutter) items-center px-3">
              {next}
              {gutter >= 180 && zoom <= 1 ? counter : null}
            </div>
          </div>
        </>
      ) : (
        <>
          <header className={cn("absolute inset-x-0 top-(--bar)", zoom > 1 && "bg-background")}>
            <div className="page flex h-13 items-center gap-1">
              {back}
              {heading}
              {download}
            </div>
          </header>
          <div
            className={cn(
              "absolute inset-x-0 bottom-0 grid grid-cols-[1fr_auto_1fr] items-center px-1.5 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))] sm:px-4",
              zoom > 1 && "bg-background",
            )}
          >
            <div className="flex">{zoomTools}</div>
            <div dir={book.direction} className="flex items-center">
              {previous}
              {counter}
              {next}
            </div>
            <div className="flex justify-end">{screenTools}</div>
          </div>
        </>
      )}
    </section>
  )
}

interface ToolButtonProps {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
  className?: string
}

function ToolButton({ icon: Icon, label, onClick, disabled, className }: ToolButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      disabled={disabled}
      className={cn("disabled:bg-transparent disabled:opacity-40", className)}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon className="size-5" />
    </Button>
  )
}
