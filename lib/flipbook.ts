import { FlipbookSounds } from "@/lib/flipbook-sounds"
import {
  backTransform,
  cut,
  foldBetween,
  mirrored,
  reachable,
  type Fold,
  type Point,
  type Side,
} from "@/lib/page-fold"

export type PageDirection = "rtl" | "ltr"

export interface FlipbookPage {
  src: string
  thumbnail: string
  alt: string
}

export interface FlipbookView {
  /** Index of the first page on show. */
  page: number
  /** Two facing pages, or one. */
  spread: boolean
  zoom: number
}

interface FlipbookOptions {
  pages: FlipbookPage[]
  direction: PageDirection
  /** Width divided by height. */
  ratio: number
  onChange: (view: FlipbookView) => void
}

/** A leaf on its way over. Positions are measured from the top of the spine. */
interface Turn {
  forward: boolean
  target: number
  /** The side the leaf lifts from. */
  side: Side
  /** One page at a time, going back: the leaf comes in from beyond the spine instead of leaving. */
  returning: boolean
  front: HTMLElement
  back: HTMLElement
  fromBottom: boolean
  /** The lifted corner. `x` counts from the spine towards `side`. */
  corner: Point
}

type Motion =
  | { kind: "lift"; open: boolean; size: number }
  | { kind: "follow"; to: Point }
  | { kind: "settle"; from: Point; completes: boolean; started: number; duration: number }

const TURN_MS = 680
const MIN_SETTLE_MS = 260
/** How high the corner rises on its way over, against the page height. */
const TURN_RISE = 0.08
const DRAG_RISE = 0.2
/** Measured on Heyzine: the corner lifts by this much, when the mouse is this close. */
const LIFT_PX = 28
const LIFT_ZONE = { across: 64, along: 130 }
const LIFT_EASE_MS = 95
const FOLLOW_EASE_MS = 40
const DRAG_START_PX = 6
const SWIPE_MS = 300
const SWIPE_PX = 30
const DOUBLE_TAP_MS = 240
const DOUBLE_TAP_ZOOM = 2.2
export const MIN_ZOOM = 0.5
export const MAX_ZOOM = 4
/** Room around a page for its shadow. */
const SHADOW_PX = 48

/**
 * How large to draw a page, and whether two fit side by side. One page wins
 * when facing pages would come out much smaller, as on an upright phone.
 */
export function fitPages(width: number, height: number, ratio: number) {
  const single = Math.min(height, width / ratio)
  const facing = Math.min(height, width / 2 / ratio)
  const spread = facing >= single * 0.75
  const pageHeight = Math.max(1, Math.floor(spread ? facing : single))
  return { spread, pageHeight, pageWidth: Math.max(1, Math.floor(pageHeight * ratio)) }
}

/** The pages on show when `page` is, counted from 1. The cover stands alone, and so does an even last page. */
export function visiblePages(page: number, count: number, spread: boolean): [number, number] {
  if (!spread || page === 0) return [page + 1, page + 1]
  const first = page % 2 === 1 ? page : page - 1
  return [first + 1, Math.min(first + 2, count)]
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function smooth(value: number): number {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function mix(from: number, to: number, t: number): number {
  return from + (to - from) * t
}

/**
 * The magazine reader: pages that fold over under the pointer, right to left or
 * left to right, with pinch, wheel and double-tap zoom.
 *
 * Everything hangs from the spine. A cover lies on one side of it with nothing
 * on the other, so the book slides sideways as it opens and closes to keep what
 * is on show in the middle.
 */
export class Flipbook {
  readonly sounds = new FlipbookSounds()
  private readonly pages: HTMLElement[]
  private readonly zoomLayer = layer("flipbook-zoom")
  private readonly book = layer("flipbook-book")
  /** The white back of a leaf when pages are shown one at a time. */
  private readonly blank = layer("flipbook-page")
  private readonly castShadow = layer("flipbook-shade")
  private readonly curl = layer("flipbook-shade")
  private readonly observer: ResizeObserver
  private readonly rtl: boolean
  private readonly stillness = window.matchMedia("(prefers-reduced-motion: reduce)")

  private spread = false
  private pageWidth = 1
  private pageHeight = 1
  private page = 0
  private turning: Turn | null = null
  private motion: Motion | null = null
  private frame = 0
  private lastFrame = 0

  private zoom = 1
  private pan: Point = { x: 0, y: 0 }

  private pointers = new Map<number, Point>()
  private gesture: { kind: "press" | "turn" | "pan" | "pinch"; at: Point; time: number; grip: Point } | null = null
  private lastTap: { at: Point; time: number } | null = null
  private tapTimer: number | undefined

  constructor(
    private readonly stage: HTMLElement,
    private readonly options: FlipbookOptions,
  ) {
    this.rtl = options.direction === "rtl"
    this.pages = options.pages.map(createPage)
    this.book.append(...this.pages, this.blank, this.castShadow, this.curl)
    this.zoomLayer.append(this.book)
    stage.append(this.zoomLayer)

    stage.addEventListener("pointerdown", this.onPointerDown)
    stage.addEventListener("pointermove", this.onPointerMove)
    stage.addEventListener("pointerup", this.onPointerUp)
    stage.addEventListener("pointercancel", this.onPointerCancel)
    stage.addEventListener("pointerleave", this.onPointerLeave)
    stage.addEventListener("wheel", this.onWheel, { passive: false })
    this.observer = new ResizeObserver(() => this.layout())
    this.observer.observe(stage)
    this.layout()
  }

  destroy(): void {
    cancelAnimationFrame(this.frame)
    window.clearTimeout(this.tapTimer)
    this.observer.disconnect()
    this.stage.removeEventListener("pointerdown", this.onPointerDown)
    this.stage.removeEventListener("pointermove", this.onPointerMove)
    this.stage.removeEventListener("pointerup", this.onPointerUp)
    this.stage.removeEventListener("pointercancel", this.onPointerCancel)
    this.stage.removeEventListener("pointerleave", this.onPointerLeave)
    this.stage.removeEventListener("wheel", this.onWheel)
    this.sounds.destroy()
    this.zoomLayer.remove()
  }

  next(): void {
    this.turn(true)
  }

  previous(): void {
    this.turn(false)
  }

  zoomBy(factor: number): void {
    this.zoomLayer.dataset.smooth = ""
    const next = this.zoom * factor
    // Land on the fitted size when passing it.
    this.zoomTo((this.zoom < 1 && next > 1) || (this.zoom > 1 && next < 1) ? 1 : next, this.centre())
  }

  // Pages

  private loadAround(page: number): void {
    for (const element of this.pages.slice(Math.max(0, page - 3), page + 6)) {
      const image = element.firstElementChild as HTMLImageElement
      if (!image.dataset.src) continue
      image.src = image.dataset.src
      delete image.dataset.src
      // Ready to draw before its page turns up, so the turn does not stutter.
      void image.decode().catch(() => {})
    }
  }

  private sideOf(index: number): Side {
    const right = this.spread ? index % 2 === 0 : true
    return right !== this.rtl ? 1 : -1
  }

  // Size and place

  private layout(): void {
    const width = this.zoomLayer.clientWidth
    const height = this.zoomLayer.clientHeight
    if (width === 0 || height === 0) return
    this.finish()
    Object.assign(this, fitPages(width, height, this.options.ratio))
    this.book.style.setProperty("--page-width", `${this.pageWidth}px`)
    this.book.style.setProperty("--page-height", `${this.pageHeight}px`)
    this.zoomTo(1, this.centre())
    this.arrive(this.page)
  }

  /** How far the spine sits from the middle while `page` is on show. */
  private shiftFor(page: number): number {
    return this.standsAlone(page) ? (-this.sideOf(page) * this.pageWidth) / 2 : 0
  }

  /** How far over the leaf is, from 0 to 1. */
  private progress(turn: Turn, x = turn.corner.x): number {
    const over = clamp((this.pageWidth - x) / (2 * this.pageWidth), 0, 1)
    return turn.returning ? 1 - over : over
  }

  /** Lifting a corner leaves the book where it is. It slides once the leaf is well on its way. */
  private shiftDuring(turn: Turn, x = turn.corner.x): number {
    const t = smooth((this.progress(turn, x) - 0.08) / 0.84)
    return mix(this.shiftFor(this.page), this.shiftFor(turn.target), t)
  }

  private arrive(page: number): void {
    this.page = page
    this.turning = null
    this.motion = null
    this.loadAround(page)
    this.draw()
    this.report()
  }

  private report(): void {
    const landing = this.turning && this.motion?.kind === "settle" && this.motion.completes
    this.options.onChange({ page: landing ? this.turning!.target : this.page, spread: this.spread, zoom: this.zoom })
  }

  // Turning

  private target(forward: boolean): number | null {
    const count = this.pages.length
    const [first, last] = visiblePages(this.page, count, this.spread)
    if (forward) return last < count ? last : null
    if (first === 1) return null
    return visiblePages(first - 2, count, this.spread)[0] - 1
  }

  private begin(forward: boolean, fromBottom: boolean): Turn | null {
    const current = this.turning
    if (current && this.motion?.kind !== "settle" && current.forward === forward && current.fromBottom === fromBottom) {
      return current
    }
    this.finish()
    const target = this.target(forward)
    if (target === null) return null
    this.loadAround(target)
    const [first, last] = visiblePages(this.page, this.pages.length, this.spread)
    const returning = !this.spread && !forward
    const front = returning ? target : forward ? last - 1 : first - 1
    const back = forward ? target : visiblePages(target, this.pages.length, true)[1] - 1
    this.turning = {
      forward,
      target,
      returning,
      fromBottom,
      side: this.sideOf(front),
      front: this.pages[front],
      back: this.spread ? this.pages[back] : this.blank,
      corner: { x: returning ? -this.pageWidth : this.pageWidth, y: fromBottom ? this.pageHeight : 0 },
    }
    return this.turning
  }

  private turn(forward: boolean, fromBottom = true): void {
    if (this.stillness.matches) {
      this.finish()
      const target = this.target(forward)
      if (target !== null) this.arrive(target)
      return
    }
    if (this.begin(forward, fromBottom)) this.settle(true)
  }

  /** Let the leaf fall: all the way over, or back to where it was. */
  private settle(completes: boolean): void {
    const turn = this.turning
    if (!turn) return
    const left = completes ? 1 - this.progress(turn) : this.progress(turn)
    if (completes) this.sounds.play("turn")
    this.motion = {
      kind: "settle",
      from: turn.corner,
      completes,
      started: performance.now(),
      duration: Math.max(MIN_SETTLE_MS, TURN_MS * Math.sqrt(left)),
    }
    if (completes) this.report()
    this.animate()
  }

  /** Jump to the end of whatever is moving. */
  private finish(): void {
    const turn = this.turning
    if (!turn) return
    this.arrive(this.motion?.kind === "settle" && this.motion.completes ? turn.target : this.page)
  }

  private lift(corner: { forward: boolean; fromBottom: boolean } | null): void {
    if (this.motion?.kind === "settle" || this.motion?.kind === "follow") return
    if (!corner) {
      if (this.motion) this.motion.open = false
      this.animate()
      return
    }
    const before = this.turning
    const turn = this.begin(corner.forward, corner.fromBottom)
    if (!turn) return
    if (turn !== before) this.motion = { kind: "lift", open: false, size: 0 }
    if (this.motion?.kind !== "lift" || this.motion.open) return
    this.motion.open = true
    this.sounds.play("lift")
    this.animate()
  }

  private animate(): void {
    if (this.frame) return
    this.lastFrame = performance.now()
    this.frame = requestAnimationFrame(this.step)
  }

  private step = (): void => {
    this.frame = 0
    const now = performance.now()
    const elapsed = Math.min(64, now - this.lastFrame)
    const turn = this.turning
    const motion = this.motion
    if (!turn || !motion) return
    this.lastFrame = now

    const { pageWidth: width, pageHeight: height } = this
    const flat = turn.fromBottom ? height : 0
    const inwards = turn.fromBottom ? -1 : 1
    let resting = false

    if (motion.kind === "lift") {
      const size = motion.open ? Math.min(LIFT_PX, width / 6) : 0
      motion.size = mix(motion.size, size, 1 - Math.exp(-elapsed / LIFT_EASE_MS))
      resting = Math.abs(motion.size - size) < 0.4
      if (resting && !motion.open) return this.arrive(this.page)
      turn.corner = { x: width - motion.size, y: flat + inwards * motion.size }
    } else if (motion.kind === "follow") {
      const t = 1 - Math.exp(-elapsed / FOLLOW_EASE_MS)
      turn.corner = { x: mix(turn.corner.x, motion.to.x, t), y: mix(turn.corner.y, motion.to.y, t) }
      resting = Math.hypot(turn.corner.x - motion.to.x, turn.corner.y - motion.to.y) < 0.3
    } else {
      const t = clamp((now - motion.started) / motion.duration, 0, 1)
      if (t === 1) return this.arrive(motion.completes ? turn.target : this.page)
      // Quick off the mark, then the page floats down.
      const eased = 1 - (1 - t) ** 2.4
      const end = motion.completes !== turn.returning ? -width : width
      const rise = motion.completes ? TURN_RISE * height * Math.sin(Math.PI * eased) : 0
      turn.corner = {
        x: mix(motion.from.x, end, eased),
        y: flat + (motion.from.y - flat) * (1 - eased) ** 2 + inwards * rise,
      }
    }
    this.draw()
    if (!resting) this.frame = requestAnimationFrame(this.step)
  }

  // Drawing

  private draw(): void {
    const turn = this.turning
    const shown = new Map<HTMLElement, { side: Side; level: number }>()
    const show = (page: number, level: number) => {
      const [first, last] = visiblePages(page, this.pages.length, this.spread)
      for (let index = first - 1; index < last; index++) {
        shown.set(this.pages[index], { side: this.sideOf(index), level })
      }
    }
    // The page the leaf uncovers is simply lying underneath. Under a cover there is none.
    if (turn) show(turn.target, 1)
    show(this.page, 2)
    if (turn) {
      shown.set(turn.front, { side: turn.side, level: 3 })
      shown.set(turn.back, { side: -turn.side as Side, level: 5 })
    }

    for (const element of [...this.pages, this.blank]) {
      const place = shown.get(element)
      element.style.display = place ? "" : "none"
      if (!place) continue
      element.dataset.side = place.side === 1 ? "right" : "left"
      element.style.zIndex = String(place.level)
      element.style.transform = element.style.clipPath = ""
      element.style.removeProperty("--shadow")
      // Facing pages lie flat against each other: neither shades the other across the spine.
      element.toggleAttribute("data-facing", !this.standsAlone(place.level === 1 ? turn!.target : this.page))
    }
    this.castShadow.style.display = this.curl.style.display = "none"

    const shift = turn ? this.shiftDuring(turn) : this.shiftFor(this.page)
    this.book.style.transform = `translate(${shift}px, ${-this.pageHeight / 2}px)`
    if (turn) this.drawTurn(turn)
  }

  private drawTurn(turn: Turn): void {
    const { pageWidth: width, pageHeight: height } = this
    const size = { width, height }
    const { side } = turn
    const held = reachable(turn.corner, size, turn.fromBottom)
    const fold = foldBetween({ x: side * width, y: turn.fromBottom ? height : 0 }, { x: side * held.x, y: held.y })
    if (!fold) {
      turn.back.style.display = "none"
      return
    }

    const frontLeft = side === 1 ? 0 : -width
    const backLeft = side === 1 ? -width : 0
    const underneath = mirrored(fold)
    turn.front.style.clipPath = polygon(
      cut(this.outline(side, SHADOW_PX, this.standsAlone(this.page)), fold, false),
      frontLeft,
    )

    const transform = `matrix(${backTransform(fold).join(",")})`
    turn.back.style.transformOrigin = `${-backLeft}px 0`
    turn.back.style.transform = transform
    turn.back.style.clipPath = polygon(
      cut(this.outline(-side as Side, SHADOW_PX, this.standsAlone(turn.target)), underneath, true),
      backLeft,
    )

    const over = clamp((width - held.x) / (2 * width), 0, 1)
    const facing = [this.page, turn.target].flatMap((page) => {
      const [first, last] = visiblePages(page, this.pages.length, this.spread)
      return this.pages.slice(first - 1, last)
    })
    const lies = (element: HTMLElement, on: Side) =>
      element !== turn.front && element !== turn.back && (element.dataset.side === "right" ? 1 : -1) === on
    const uncovers = facing.some((element) => lies(element, side))
    const covers = facing.some((element) => lies(element, -side as Side))
    // Pages stacked on each other cast one shadow around the book, not two.
    if (uncovers) turn.front.style.setProperty("--shadow", "0")
    const landing = covers ? clamp((1 - over) * 5, 0, 1) : 1
    turn.back.style.setProperty("--shadow", String(landing * clamp(fold.depth / (width * 0.25), 0, 1)))

    // The shading fades as the leaf comes to rest on either side.
    const strength = Math.min(1, (1 - over) * 3)
    const reach = Math.min(fold.depth, width * 0.4)

    // The page bends at the fold: dark in the crease, light on the bend, then flat.
    this.curl.style.display = ""
    this.curl.style.left = `${backLeft}px`
    this.curl.style.zIndex = "6"
    this.curl.style.transformOrigin = turn.back.style.transformOrigin
    this.curl.style.transform = transform
    this.curl.style.clipPath = polygon(cut(this.outline(-side as Side, 0), underneath, true), backLeft)
    this.curl.style.backgroundImage = this.gradient(underneath, backLeft, [
      [0, `rgb(0 0 0 / ${0.22 * strength})`],
      [reach * 0.14, `rgb(255 255 255 / ${0.42 * strength})`],
      [reach * 0.42, `rgb(0 0 0 / ${0.16 * strength})`],
      [reach, "rgb(0 0 0 / 0)"],
    ])

    // It throws a shadow on the page it uncovers. There is nothing to shade beneath a cover.
    if (!uncovers) return
    this.castShadow.style.display = ""
    this.castShadow.style.left = `${frontLeft}px`
    this.castShadow.style.zIndex = "4"
    this.castShadow.style.clipPath = polygon(cut(this.outline(side, 0), fold, true), frontLeft)
    this.castShadow.style.backgroundImage = this.gradient(fold, frontLeft, [
      [0, `rgb(0 0 0 / ${0.38 * strength})`],
      [Math.min(fold.depth * 0.9, width * 0.22), "rgb(0 0 0 / 0)"],
    ])
  }

  /** A page's edges, with room for its shadow. At the spine, only when no page lies across it. */
  private outline(side: Side, room = SHADOW_PX, alone = false): Point[] {
    const inner = alone ? -side * room : 0
    const outer = side * (this.pageWidth + room)
    return [
      { x: inner, y: -room },
      { x: outer, y: -room },
      { x: outer, y: this.pageHeight + room },
      { x: inner, y: this.pageHeight + room },
    ]
  }

  private standsAlone(page: number): boolean {
    const [first, last] = visiblePages(page, this.pages.length, this.spread)
    return first === last
  }

  /** Colours laid out by their distance from the fold, on the lifted side of it. */
  private gradient({ middle, normal }: Fold, left: number, stops: [number, string][]): string {
    // CSS measures a gradient from the centre of the box, along its angle.
    const length = Math.abs(this.pageWidth * normal.x) + Math.abs(this.pageHeight * normal.y)
    const start =
      length / 2 + (middle.x - left - this.pageWidth / 2) * normal.x + (middle.y - this.pageHeight / 2) * normal.y
    const angle = Math.atan2(normal.x, -normal.y)
    return `linear-gradient(${angle}rad, ${stops.map(([at, colour]) => `${colour} ${start + at}px`).join(", ")})`
  }

  // Zoom

  private centre(): Point {
    const box = this.stage.getBoundingClientRect()
    const { offsetLeft, offsetTop, clientWidth, clientHeight } = this.zoomLayer
    return { x: box.left + offsetLeft + clientWidth / 2, y: box.top + offsetTop + clientHeight / 2 }
  }

  /** Zoom so that the spot under `at` stays under it. */
  private zoomTo(zoom: number, at: Point): void {
    const next = clamp(zoom, MIN_ZOOM, MAX_ZOOM)
    const centre = this.centre()
    const change = next / this.zoom
    const before = this.zoom
    this.pan = {
      x: at.x - centre.x - (at.x - centre.x - this.pan.x) * change,
      y: at.y - centre.y - (at.y - centre.y - this.pan.y) * change,
    }
    this.zoom = next
    this.placeZoom()
    if (before !== next) this.report()
  }

  private placeZoom(): void {
    const width = this.pageWidth * (this.spread ? 2 : 1) * this.zoom
    const height = this.pageHeight * this.zoom
    const roomX = Math.max(0, (width - this.stage.clientWidth) / 2 + 24)
    const roomY = Math.max(0, (height - this.stage.clientHeight) / 2 + 72)
    this.pan =
      this.zoom <= 1
        ? { x: 0, y: 0 }
        : { x: clamp(this.pan.x, -roomX, roomX), y: clamp(this.pan.y, -roomY, roomY) }
    this.zoomLayer.style.transform =
      this.zoom === 1 ? "" : `translate(${this.pan.x}px, ${this.pan.y}px) scale(${this.zoom})`
  }

  // Pointer, touch and wheel

  /** Where the pointer is on the book: across from the middle of the reader, down from the top of the page. */
  private onBook(event: Point): Point {
    const centre = this.centre()
    return {
      x: (event.x - centre.x - this.pan.x) / this.zoom,
      y: (event.y - centre.y - this.pan.y) / this.zoom + this.pageHeight / 2,
    }
  }

  /** The turn whose corner is under the mouse. */
  private cornerAt(at: Point): { forward: boolean; fromBottom: boolean } | null {
    const { x, y } = this.onBook(at)
    const across = Math.min(LIFT_ZONE.across, this.pageWidth / 5)
    const along = Math.min(LIFT_ZONE.along, this.pageHeight / 5)
    const fromBottom = y > this.pageHeight / 2
    const down = fromBottom ? this.pageHeight - y : y
    if (down < 0 || down > along) return null
    const [first, last] = visiblePages(this.page, this.pages.length, this.spread)
    for (const forward of [true, false]) {
      // One page at a time, the way back has no corner to lift.
      if (!forward && !this.spread) continue
      if (this.target(forward) === null) continue
      const side = this.sideOf((forward ? last : first) - 1)
      const inside = this.pageWidth - side * (x - this.shiftFor(this.page))
      if (inside >= 0 && inside <= across) return { forward, fromBottom }
    }
    return null
  }

  private hover(at: Point): void {
    const corner = this.zoom <= 1 && !this.stillness.matches ? this.cornerAt(at) : null
    this.stage.toggleAttribute("data-corner", corner !== null)
    this.lift(corner)
  }

  /** Where the corner belongs while a finger or the mouse holds the page. */
  private follow(turn: Turn, at: Point, press: Point, grip: Point): Point {
    const pointer = this.onBook(at)
    const travelled = Math.abs(at.x - press.x) / this.zoom
    // Taken from the middle of the page, the corner catches up with the finger along the way.
    const slack = grip.x * (1 - smooth(travelled / (this.pageWidth * 0.6)))
    let x = turn.corner.x
    for (let i = 0; i < 8; i++) x = turn.side * (pointer.x - this.shiftDuring(turn, x)) + slack
    // Pulled from the side rather than the corner, paper still bends corner first.
    const beside = smooth(Math.abs(grip.y) / (this.pageHeight * 0.25))
    const bend = beside * DRAG_RISE * this.pageHeight * Math.sin(Math.PI * this.progress(turn, x))
    return reachable(
      { x, y: pointer.y + grip.y + (turn.fromBottom ? -bend : bend) },
      { width: this.pageWidth, height: this.pageHeight },
      turn.fromBottom,
    )
  }

  private pinchSpan(): { middle: Point; distance: number } {
    const [a, b] = [...this.pointers.values()]
    return { middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.hypot(a.x - b.x, a.y - b.y) }
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return
    this.stage.setPointerCapture(event.pointerId)
    const at = { x: event.clientX, y: event.clientY }
    this.pointers.set(event.pointerId, at)
    delete this.zoomLayer.dataset.smooth
    if (this.pointers.size === 2) {
      if (this.gesture?.kind === "turn") this.settle(false)
      this.gesture = { kind: "pinch", at: this.pinchSpan().middle, time: event.timeStamp, grip: { x: 0, y: 0 } }
      return
    }
    this.gesture = { kind: this.zoom > 1 ? "pan" : "press", at, time: event.timeStamp, grip: { x: 0, y: 0 } }
  }

  private onPointerMove = (event: PointerEvent): void => {
    const now = { x: event.clientX, y: event.clientY }
    const before = this.pointers.get(event.pointerId)
    const gesture = this.gesture

    if (!before || !gesture) {
      if (event.pointerType === "mouse") this.hover(now)
      return
    }

    if (gesture.kind === "pinch") {
      const from = this.pinchSpan()
      this.pointers.set(event.pointerId, now)
      if (this.pointers.size < 2) return
      const to = this.pinchSpan()
      this.pan = { x: this.pan.x + to.middle.x - from.middle.x, y: this.pan.y + to.middle.y - from.middle.y }
      this.zoomTo((this.zoom * to.distance) / Math.max(1, from.distance), to.middle)
      return
    }

    this.pointers.set(event.pointerId, now)
    if (gesture.kind === "pan") {
      this.pan = { x: this.pan.x + now.x - before.x, y: this.pan.y + now.y - before.y }
      this.placeZoom()
      return
    }
    if (gesture.kind === "press" && !this.grab(gesture, now)) return
    const turn = this.turning
    if (!turn) return
    this.motion = { kind: "follow", to: this.follow(turn, now, gesture.at, gesture.grip) }
    this.animate()
  }

  /** Once the pointer has moved far enough sideways, it holds the page. */
  private grab(gesture: NonNullable<typeof this.gesture>, now: Point): boolean {
    const dx = now.x - gesture.at.x
    if (Math.abs(dx) < DRAG_START_PX || Math.abs(dx) < Math.abs(now.y - gesture.at.y)) return false
    const from = this.onBook(gesture.at)
    const turn = this.begin(this.rtl ? dx > 0 : dx < 0, from.y > this.pageHeight / 2)
    if (!turn) return false
    gesture.kind = "turn"
    gesture.grip = {
      x: turn.corner.x - turn.side * (from.x - this.shiftFor(this.page)),
      y: turn.corner.y - from.y,
    }
    return true
  }

  private onPointerUp = (event: PointerEvent): void => {
    const gesture = this.gesture
    this.pointers.delete(event.pointerId)
    if (!gesture) return
    const now = { x: event.clientX, y: event.clientY }

    if (gesture.kind === "pinch") {
      // One finger may stay down after a pinch: let it carry on moving the page.
      this.gesture = this.pointers.size === 1 && this.zoom > 1 ? { ...gesture, kind: "pan" } : null
      return
    }
    this.gesture = null

    if (gesture.kind === "turn") {
      const towards = this.turning?.forward === this.rtl ? 1 : -1
      const travelled = ((now.x - gesture.at.x) * towards) / this.zoom
      const quick = event.timeStamp - gesture.time < SWIPE_MS
      this.settle(travelled > this.pageWidth * 0.35 || (quick && travelled > SWIPE_PX))
      return
    }
    if (Math.hypot(now.x - gesture.at.x, now.y - gesture.at.y) < DRAG_START_PX * 1.5) this.tap(event, now)
  }

  private tap(event: PointerEvent, at: Point): void {
    if (event.pointerType === "mouse") {
      if (this.zoom <= 1) this.turnFrom(at)
      return
    }
    const last = this.lastTap
    window.clearTimeout(this.tapTimer)
    if (last && event.timeStamp - last.time < DOUBLE_TAP_MS && Math.hypot(at.x - last.at.x, at.y - last.at.y) < 40) {
      this.lastTap = null
      this.zoomLayer.dataset.smooth = ""
      this.zoomTo(this.zoom === 1 ? DOUBLE_TAP_ZOOM : 1, at)
      return
    }
    this.lastTap = { at, time: event.timeStamp }
    // Wait out a possible second tap before turning the page.
    if (this.zoom <= 1) this.tapTimer = window.setTimeout(() => this.turnFrom(at), DOUBLE_TAP_MS)
  }

  /** A tap on the page turns it towards the side that was tapped. */
  private turnFrom(at: Point): void {
    const { x, y } = this.onBook(at)
    const [first, last] = visiblePages(this.page, this.pages.length, this.spread)
    const alone = first === last
    if (y < 0 || y > this.pageHeight || Math.abs(x) > this.pageWidth * (alone ? 0.5 : 1)) return
    const onward = this.rtl ? -x : x
    // A lone cover turns the only way it can. On a phone, most of the page leads on.
    const forward = this.spread ? (alone ? first === 1 : onward > 0) : onward > this.pageWidth * -0.15
    this.turn(forward, y > this.pageHeight / 2)
  }

  private onPointerCancel = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId)
    if (this.gesture?.kind === "turn") this.settle(false)
    this.gesture = null
  }

  private onPointerLeave = (event: PointerEvent): void => {
    if (event.pointerType === "mouse" && !this.gesture) this.lift(null)
  }

  private onWheel = (event: WheelEvent): void => {
    delete this.zoomLayer.dataset.smooth
    // A trackpad pinch arrives as ctrl + wheel.
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault()
      this.zoomTo(this.zoom * Math.exp(-event.deltaY * 0.01), { x: event.clientX, y: event.clientY })
    } else if (this.zoom > 1) {
      event.preventDefault()
      this.pan = { x: this.pan.x - event.deltaX, y: this.pan.y - event.deltaY }
      this.placeZoom()
    }
  }
}

function layer(className: string): HTMLElement {
  const element = document.createElement("div")
  element.className = className
  return element
}

function createPage({ src, thumbnail, alt }: FlipbookPage): HTMLElement {
  const page = layer("flipbook-page")
  const image = document.createElement("img")
  image.alt = alt
  image.draggable = false
  image.decoding = "async"
  image.dataset.src = src
  // The small version shows at once, underneath, until the sharp one arrives.
  image.style.backgroundImage = `url("${thumbnail}")`
  page.append(image)
  return page
}

function polygon(points: Point[], left: number): string {
  if (points.length < 3) return "polygon(0 0)"
  return `polygon(${points.map(({ x, y }) => `${(x - left).toFixed(2)}px ${y.toFixed(2)}px`).join(",")})`
}
