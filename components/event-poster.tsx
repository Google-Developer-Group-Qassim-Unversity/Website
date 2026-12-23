"use client"

import { useState } from "react"
import Image from "next/image"
import { Ribbon } from "@/components/ribbon"
import { ImageZoom } from "@/components/ui/shadcn-io/image-zoom"
import { cn } from "@/lib/utils"

const FRAME = 4 / 5

/** Events without a poster take turns, so a row of them doesn't look like one event. */
const TONES = ["bg-blue-soft", "bg-green-soft", "bg-yellow-soft"]

/** Fades the two edges of a picture that doesn't fill the frame. */
function edgeMask(width: number, height: number): string | undefined {
  const shape = width / height / FRAME
  if (Math.abs(shape - 1) < 0.03) return undefined
  const shown = shape > 1 ? 1 / shape : shape
  const gap = ((1 - shown) / 2) * 100
  const fade = shown * 14
  return `linear-gradient(${shape > 1 ? "to bottom" : "to right"}, transparent ${gap}%, #000 ${gap + fade}%, #000 ${100 - gap - fade}%, transparent ${100 - gap}%)`
}

/**
 * An event's poster, always in the 4:5 frame posters are made for. Another shape
 * is shown whole over a blurred copy of itself, its edges fading into the copy.
 * With no poster the event's name takes its place.
 */
export function EventPoster({ event, sizes, priority, zoom, className }: { event: { id: number; name: string; image_url: string | null }; sizes: string; priority?: boolean; /** Opens the poster full screen on a click. */ zoom?: boolean; className?: string }) {
  const [maskImage, setMaskImage] = useState<string>()

  if (!event.image_url) {
    return (
      <span className={cn("@container relative isolate flex aspect-[4/5] shrink-0 flex-col justify-end overflow-hidden p-[9%]", TONES[event.id % TONES.length], className)}>
        <Ribbon
          box={[320, 400]}
          stroke={30}
          d="M 350 40 C 270 150, 190 150, 128 118 C 60 82, 84 22, 142 44 C 206 70, 176 176, 92 190 C 40 198, 0 176, -40 150"
          className="absolute inset-0 -z-10 size-full"
        />
        <b className="text-[12cqi] leading-[1.4] font-black text-foreground" aria-hidden="true">
          <bdi className="-mx-3 line-clamp-3 px-3 align-page wrap-break-word">{event.name}</bdi>
        </b>
      </span>
    )
  }

  const picture = (
    <Image
      src={event.image_url}
      alt={zoom ? event.name : ""}
      fill
      sizes={sizes}
      priority={priority}
      className="object-contain"
      style={{ maskImage }}
      onLoad={({ currentTarget }) => setMaskImage(edgeMask(currentTarget.naturalWidth, currentTarget.naturalHeight))}
    />
  )

  return (
    <span className={cn("relative block aspect-[4/5] shrink-0 overflow-hidden bg-surface-3", className)}>
      <Image src={event.image_url} alt="" fill sizes="64px" className="scale-[1.7] object-cover blur-2xl saturate-[1.15]" />
      {zoom ? (
        <ImageZoom zoomMargin={20} zoomImg={{ src: event.image_url, srcSet: undefined }} className="absolute! inset-0 [&_[data-rmiz-content]]:absolute [&_[data-rmiz-content]]:inset-0">{picture}</ImageZoom>
      ) : picture}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] border border-foreground/9" />
    </span>
  )
}
