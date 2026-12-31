import * as React from "react";

import { cn } from "@/lib/utils";

type Point = [number, number];

/** Waves that carry a line on from `[x, y]`, leaving in the direction of `[dx, dy]`. */
function wavesFrom([x, y]: Point, [dx, dy]: Point) {
  const step = Math.sign(dx) * 720;
  return Array.from({ length: 4 }, (_, i) => {
    const from = x + step * i;
    const lift = i % 2 ? -dy : dy;
    return `C ${from + dx} ${y + lift}, ${from + step - dx} ${y + lift}, ${from + step} ${y}`;
  }).join(" ");
}

/** The two ends of `d` carried on in waves, so no window is wide enough to show where the line stops. */
function runOn(d: string) {
  const n = (d.match(/-?[\d.]+/g) ?? []).map(Number);
  const [startX, startY, startControlX, startControlY] = n;
  const [endControlX, endControlY, endX, endY] = n.slice(-4);
  return [
    `M ${startX} ${startY} ${wavesFrom([startX, startY], [startX - startControlX, startY - startControlY])}`,
    `M ${endX} ${endY} ${wavesFrom([endX, endY], [endX - endControlX, endY - endControlY])}`,
  ].join(" ");
}

/**
 * Google's ribbon. `d` is drawn in a `box` of [width, height] for Arabic and
 * mirrored in English. Blue is at the start of the line, yellow at the end.
 * Keep it out from behind text. One that crosses the whole window takes
 * `fullBleed`, which carries it on past both sides of its box.
 */
export function Ribbon({ d, box: [width, height], stroke, fullBleed, className }: { d: string; box: [number, number]; stroke: number; fullBleed?: boolean; className?: string }) {
  const id = React.useId();
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={cn("pointer-events-none ltr:-scale-x-100", fullBleed && "overflow-visible", className)}
    >
      <defs>
        <linearGradient id={id} x1={width} x2="0" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--r1)" />
          <stop offset=".3" stopColor="var(--r2)" />
          <stop offset=".52" stopColor="var(--r3)" />
          <stop offset=".7" stopColor="var(--r4)" />
          <stop offset=".86" stopColor="var(--r5)" />
          <stop offset="1" stopColor="var(--r6)" />
        </linearGradient>
      </defs>
      <path d={fullBleed ? `${d} ${runOn(d)}` : d} stroke={`url(#${id})`} strokeWidth={stroke} strokeLinecap="round" />
    </svg>
  );
}

/** The ribbon in a strip of its own, across the top of a card. */
export function RibbonBand() {
  return (
    <Ribbon
      box={[360, 82]}
      stroke={12}
      d="M 376 12 C 316 48, 262 6, 196 18 C 140 28, 72 2, 64 42 C 60 72, 104 72, 98 44 C 92 16, 36 26, -16 66"
      className="block h-auto w-full"
    />
  );
}
