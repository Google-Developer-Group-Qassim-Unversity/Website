import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
}

export default function GoogleFormLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="h-[calc(100dvh-5rem)] lg:mt-4 lg:h-[calc(100dvh-7rem)]">
      {children}
    </div>
  )
}
