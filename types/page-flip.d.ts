// page-flip ships no types for its bundle. These are the parts lib/flipbook.ts uses,
// including a few members its own source marks private.
declare module "page-flip" {
  export interface Point {
    x: number
    y: number
  }

  export interface FlipSettings {
    width: number
    height: number
    startPage?: number
    size?: "fixed" | "stretch"
    usePortrait?: boolean
    autoSize?: boolean
    showCover?: boolean
    useMouseEvents?: boolean
    flippingTime?: number
    maxShadowOpacity?: number
  }

  export interface FlipController {
    /** Follow the pointer with the page corner. Starts a turn when none is running. */
    fold(position: Point): void
    flip(position: Point): void
    getCalculation(): { getPosition(): Point; getCorner(): "top" | "bottom" } | null
    animateFlippingTo(from: Point, to: Point, turns: boolean): void
  }

  export interface FlipRender {
    /** Draws one frame. The library calls it on every animation frame, for ever. */
    render(time: number): void
    timer: number
    getRect(): { left: number; top: number; width: number; height: number; pageWidth: number }
    finishAnimation(): void
  }

  export class PageFlip {
    constructor(element: HTMLElement, settings: FlipSettings)
    loadFromHTML(pages: HTMLElement[]): void
    destroy(): void
    update(): void
    turnToPage(index: number): void
    flipNext(corner?: "top" | "bottom"): void
    flipPrev(corner?: "top" | "bottom"): void
    userMove(position: Point, isTouch: boolean): void
    getSettings(): FlipSettings
    getState(): "read" | "flipping" | "user_fold" | "fold_corner"
    getCurrentPageIndex(): number
    getFlipController(): FlipController
    getRender(): FlipRender
    getPageCollection(): { getPages(): { setDensity(density: "soft" | "hard"): void }[] }
    on(event: "flip" | "changeState", listener: (event: { data: unknown }) => void): this
  }
}
