"use client"

import { Direction } from "radix-ui"

/** Tells Radix which way the page reads. It never looks at `<html dir>`: without this, a menu's rows stay left to right in Arabic. */
export function DirectionProvider({ dir, children }: { dir: "ltr" | "rtl"; children: React.ReactNode }) {
  return <Direction.Provider dir={dir}>{children}</Direction.Provider>
}
