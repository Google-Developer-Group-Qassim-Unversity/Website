import type { PageFlip, Point } from "page-flip"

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
  zoomed: boolean
}

interface FlipbookOptions {
  pages: FlipbookPage[]
  direction: PageDirection
  /** Width divided by height. */
  ratio: number
  onChange: (view: FlipbookView) => void
}

const TURN_MS = 700
const DRAG_START_PX = 6
const SWIPE_MS = 300
const SWIPE_PX = 30
const DOUBLE_TAP_MS = 240
const DOUBLE_TAP_ZOOM = 2.2
const MAX_ZOOM = 4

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

/**
 * The magazine reader: pages that turn under the pointer, right to left or left
 * to right, with pinch, wheel and double-tap zoom.
 *
 * page-flip draws the turning page but only knows left-to-right books. A
 * right-to-left one is the same book in a mirror: the book is flipped with
 * `scaleX(-1)`, each picture is flipped back, and pointer positions are read
 * from the other side. That is why input is handled here and not by page-flip.
 */
export class Flipbook {
  private flip: PageFlip | null = null
  private readonly images: HTMLImageElement[] = []
  private readonly zoomLayer: HTMLElement
  private readonly shiftLayer: HTMLElement
  private readonly host: HTMLElement
  private readonly observer: ResizeObserver
  private readonly rtl: boolean
  private readonly stillness = window.matchMedia("(prefers-reduced-motion: reduce)")

  private spread = false
  private pageWidth = 1
  private pageHeight = 1
  private page = 0
  private awakeUntil = 0
  private destroyed = false

  private zoom = 1
  private pan: Point = { x: 0, y: 0 }

  private pointers = new Map<number, Point>()
  private gesture: { kind: "press" | "turn" | "pan" | "pinch"; at: Point; time: number; forward: boolean } | null = null
  private lastTap: { at: Point; time: number } | null = null
  private tapTimer: number | undefined

  constructor(
    private readonly stage: HTMLElement,
    private readonly options: FlipbookOptions,
  ) {
    this.rtl = options.direction === "rtl"
    this.zoomLayer = document.createElement("div")
    this.zoomLayer.className = "flipbook-zoom"
    this.shiftLayer = document.createElement("div")
    this.shiftLayer.className = "flipbook-shift"
    this.host = document.createElement("div")
    this.shiftLayer.append(this.host)
    this.zoomLayer.append(this.shiftLayer)
    stage.append(this.zoomLayer)
    if (this.rtl) stage.dataset.mirrored = ""

    this.observer = new ResizeObserver(() => this.layout())
    stage.addEventListener("pointerdown", this.onPointerDown)
    stage.addEventListener("pointermove", this.onPointerMove)
    stage.addEventListener("pointerup", this.onPointerUp)
    stage.addEventListener("pointercancel", this.onPointerCancel)
    stage.addEventListener("pointerleave", this.onPointerLeave)
    stage.addEventListener("wheel", this.onWheel, { passive: false })
  }

  async open(): Promise<void> {
    // Loaded here, not at the top: the bundle touches `document` as soon as it is imported.
    const { PageFlip } = await import("page-flip")
    if (this.destroyed) return
    this.measure()

    const flip = new PageFlip(this.host, {
      width: this.pageWidth,
      height: this.pageHeight,
      size: "fixed",
      autoSize: false,
      usePortrait: !this.spread,
      showCover: true,
      useMouseEvents: false,
      flippingTime: TURN_MS,
      maxShadowOpacity: 0.35,
    })
    this.flip = flip
    flip.loadFromHTML(this.options.pages.map((page) => this.createPage(page)))
    // page-flip makes covers stiff boards. A magazine's cover bends like the rest.
    for (const page of flip.getPageCollection().getPages()) page.setDensity("soft")
    this.restWhenStill(flip)
    flip.on("flip", ({ data }) => this.arrived(Number(data)))

    this.observer.observe(this.stage)
    this.layout()
  }

  destroy(): void {
    this.destroyed = true
    window.clearTimeout(this.tapTimer)
    this.observer.disconnect()
    this.stage.removeEventListener("pointerdown", this.onPointerDown)
    this.stage.removeEventListener("pointermove", this.onPointerMove)
    this.stage.removeEventListener("pointerup", this.onPointerUp)
    this.stage.removeEventListener("pointercancel", this.onPointerCancel)
    this.stage.removeEventListener("pointerleave", this.onPointerLeave)
    this.stage.removeEventListener("wheel", this.onWheel)
    delete this.stage.dataset.mirrored
    this.flip?.destroy()
    this.zoomLayer.remove()
  }

  next(): void {
    this.turn(true)
  }

  previous(): void {
    this.turn(false)
  }

  toggleZoom(at?: Point): void {
    this.zoomLayer.dataset.smooth = ""
    this.zoomTo(this.zoom > 1 ? 1 : DOUBLE_TAP_ZOOM, at ?? this.stageCentre())
  }

  // Pages

  private createPage({ src, thumbnail, alt }: FlipbookPage): HTMLElement {
    const page = document.createElement("div")
    page.className = "flipbook-page"
    const image = document.createElement("img")
    image.alt = alt
    image.draggable = false
    image.decoding = "async"
    image.dataset.src = src
    // The small version shows at once, underneath, until the sharp one arrives.
    image.style.backgroundImage = `url("${thumbnail}")`
    page.append(image)
    this.images.push(image)
    return page
  }

  private loadAround(page: number): void {
    for (const image of this.images.slice(Math.max(0, page - 3), page + 6)) {
      if (image.dataset.src) {
        image.src = image.dataset.src
        delete image.dataset.src
      }
    }
  }

  // Size and place

  private measure(): void {
    const style = getComputedStyle(this.stage)
    const width = this.stage.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
    const height = this.stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)
    Object.assign(this, fitPages(width, height, this.options.ratio))
    this.host.style.width = `${this.pageWidth * (this.spread ? 2 : 1)}px`
    this.host.style.height = `${this.pageHeight}px`
  }

  private layout(): void {
    const flip = this.flip
    if (!flip || this.stage.clientWidth === 0) return
    this.measure()
    // page-flip reads this object again on every update, so one book survives any resize.
    Object.assign(flip.getSettings(), {
      width: this.pageWidth,
      height: this.pageHeight,
      usePortrait: !this.spread,
    })
    this.host.style.minWidth = this.host.style.minHeight = "0"
    this.wake()
    flip.getRender().finishAnimation()
    flip.update()
    this.zoomTo(1, this.stageCentre())
    this.arrived(flip.getCurrentPageIndex())
  }

  /** A cover is half a spread. Slide the book so what is on show sits in the middle. */
  private centreOn(page: number): void {
    const [first, last] = visiblePages(page, this.options.pages.length, this.spread)
    let shift = 0
    if (this.spread && first === last) shift = first === 1 ? -this.pageWidth / 2 : this.pageWidth / 2
    this.shiftLayer.style.transform = `translateX(${this.rtl ? -shift : shift}px)`
  }

  private arrived(page: number): void {
    this.page = page
    this.centreOn(page)
    this.loadAround(page)
    this.report()
  }

  private report(): void {
    this.options.onChange({ page: this.page, spread: this.spread, zoomed: this.zoom > 1 })
  }

  // Turning

  private target(forward: boolean): number | null {
    const [first, last] = visiblePages(this.page, this.options.pages.length, this.spread)
    if (forward) return last < this.options.pages.length ? last : null
    if (first === 1) return null
    return visiblePages(first - 2, this.options.pages.length, this.spread)[0] - 1
  }

  private turn(forward: boolean, corner: "top" | "bottom" = "bottom"): void {
    const flip = this.flip
    if (!flip) return
    this.wake()
    flip.getRender().finishAnimation()
    const target = this.target(forward)
    if (target === null) return
    this.loadAround(target)
    if (this.stillness.matches) {
      flip.turnToPage(target)
      this.arrived(target)
      return
    }
    this.centreOn(target)
    if (forward) flip.flipNext(corner)
    else flip.flipPrev(corner)
  }

  private beginDrag(from: Point, forward: boolean): boolean {
    const flip = this.flip
    if (!flip) return false
    flip.getRender().finishAnimation()
    const target = this.target(forward)
    if (target === null) return false
    this.loadAround(target)
    this.centreOn(target)
    // page-flip picks the page from where the turn starts, so start it on the
    // edge that belongs to this direction and let the pointer take over.
    const { left, width } = flip.getRender().getRect()
    flip.getFlipController().fold({ x: forward ? left + width - 10 : this.spread ? left + 10 : 10, y: from.y })
    return true
  }

  private endDrag(completes: boolean): void {
    const flip = this.flip
    const controller = flip?.getFlipController()
    const fold = controller?.getCalculation()
    if (!flip || !controller || !fold) return
    const { pageWidth, height } = flip.getRender().getRect()
    controller.animateFlippingTo(
      fold.getPosition(),
      { x: completes ? -pageWidth : pageWidth, y: fold.getCorner() === "bottom" ? height : 0 },
      completes,
    )
    if (!completes) this.centreOn(this.page)
  }

  /** Where the pointer is on the book, in page-flip's own left-to-right terms. */
  private onBook(event: Point): Point {
    const box = this.host.getBoundingClientRect()
    return { x: this.rtl ? box.right - event.x : event.x - box.left, y: event.y - box.top }
  }

  // Drawing

  /** page-flip redraws on every frame even when nothing moves. Skip the still ones, to spare the battery. */
  private restWhenStill(flip: PageFlip): void {
    const render = flip.getRender()
    const draw = render.render.bind(render)
    render.render = (time) => {
      if (this.destroyed) return
      if (flip.getState() !== "read") this.wake()
      if (performance.now() < this.awakeUntil) draw(time)
      else render.timer = time
    }
    this.wake()
  }

  private wake(): void {
    this.awakeUntil = performance.now() + 500
  }

  // Zoom

  private stageCentre(): Point {
    const box = this.stage.getBoundingClientRect()
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  }

  /** Zoom so that the spot under `at` stays under it. */
  private zoomTo(zoom: number, at: Point): void {
    const next = clamp(zoom, 1, MAX_ZOOM)
    const centre = this.stageCentre()
    const change = next / this.zoom
    const wasZoomed = this.zoom > 1
    this.pan = {
      x: at.x - centre.x - (at.x - centre.x - this.pan.x) * change,
      y: at.y - centre.y - (at.y - centre.y - this.pan.y) * change,
    }
    this.zoom = next
    this.placeZoom()
    if (wasZoomed !== next > 1) this.report()
  }

  private placeZoom(): void {
    const width = this.pageWidth * (this.spread ? 2 : 1) * this.zoom
    const height = this.pageHeight * this.zoom
    const roomX = Math.max(0, (width - this.stage.clientWidth) / 2 + 24)
    const roomY = Math.max(0, (height - this.stage.clientHeight) / 2 + 72)
    this.pan =
      this.zoom === 1
        ? { x: 0, y: 0 }
        : { x: clamp(this.pan.x, -roomX, roomX), y: clamp(this.pan.y, -roomY, roomY) }
    this.zoomLayer.style.transform =
      this.zoom === 1 ? "" : `translate(${this.pan.x}px, ${this.pan.y}px) scale(${this.zoom})`
  }

  // Pointer, touch and wheel

  private pinchSpan(): { middle: Point; distance: number } {
    const [a, b] = [...this.pointers.values()]
    return { middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.hypot(a.x - b.x, a.y - b.y) }
  }

  private onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return
    this.stage.setPointerCapture(event.pointerId)
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    delete this.zoomLayer.dataset.smooth
    if (this.pointers.size === 2) {
      if (this.gesture?.kind === "turn") this.endDrag(false)
      this.gesture = { kind: "pinch", at: this.pinchSpan().middle, time: event.timeStamp, forward: false }
      return
    }
    this.gesture = {
      kind: this.zoom > 1 ? "pan" : "press",
      at: { x: event.clientX, y: event.clientY },
      time: event.timeStamp,
      forward: false,
    }
  }

  private onPointerMove = (event: PointerEvent): void => {
    const now = { x: event.clientX, y: event.clientY }
    const before = this.pointers.get(event.pointerId)
    const gesture = this.gesture

    if (!before || !gesture) {
      // Hovering with a mouse: the nearest corner lifts, as an invitation to turn.
      if (event.pointerType === "mouse" && this.zoom === 1 && !this.stillness.matches) {
        this.wake()
        this.flip?.userMove(this.onBook(now), false)
      }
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
    if (gesture.kind === "press") {
      const dx = now.x - gesture.at.x
      if (Math.abs(dx) < DRAG_START_PX || Math.abs(dx) < Math.abs(now.y - gesture.at.y)) return
      gesture.forward = this.rtl ? dx > 0 : dx < 0
      this.wake()
      if (!this.beginDrag(this.onBook(gesture.at), gesture.forward)) return
      gesture.kind = "turn"
    }
    this.wake()
    this.flip?.getFlipController().fold(this.onBook(now))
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

    const travelled = (now.x - gesture.at.x) * (gesture.forward === this.rtl ? 1 : -1)
    const quick = event.timeStamp - gesture.time < SWIPE_MS
    if (gesture.kind === "turn") {
      this.endDrag(travelled > this.pageWidth * 0.35 || (quick && travelled > SWIPE_PX))
      return
    }
    if (Math.hypot(now.x - gesture.at.x, now.y - gesture.at.y) < DRAG_START_PX * 1.5) this.tap(event, now)
  }

  private tap(event: PointerEvent, at: Point): void {
    if (event.pointerType === "mouse") {
      if (this.zoom === 1) this.turnFrom(at)
      return
    }
    const last = this.lastTap
    window.clearTimeout(this.tapTimer)
    if (last && event.timeStamp - last.time < DOUBLE_TAP_MS && Math.hypot(at.x - last.at.x, at.y - last.at.y) < 40) {
      this.lastTap = null
      this.toggleZoom(at)
      return
    }
    this.lastTap = { at, time: event.timeStamp }
    // Wait out a possible second tap before turning the page.
    if (this.zoom === 1) this.tapTimer = window.setTimeout(() => this.turnFrom(at), DOUBLE_TAP_MS)
  }

  /** A tap on the page turns it towards the side that was tapped. */
  private turnFrom(at: Point): void {
    const { x, y } = this.onBook(at)
    const width = this.host.offsetWidth
    const [first, last] = visiblePages(this.page, this.options.pages.length, this.spread)
    const alone = this.spread && first === last
    if (y < 0 || y > this.pageHeight || x < 0 || x > width) return
    // A lone cover turns the only way it can.
    const forward = alone ? first === 1 : x > width * (this.spread ? 0.5 : 0.35)
    this.turn(forward, y < this.pageHeight / 2 ? "top" : "bottom")
  }

  private onPointerCancel = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId)
    if (this.gesture?.kind === "turn") this.endDrag(false)
    this.gesture = null
  }

  private onPointerLeave = (event: PointerEvent): void => {
    // Lets a lifted corner fall back.
    if (event.pointerType === "mouse" && !this.gesture && this.zoom === 1) {
      this.wake()
      this.flip?.userMove({ x: -100, y: -100 }, false)
    }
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
