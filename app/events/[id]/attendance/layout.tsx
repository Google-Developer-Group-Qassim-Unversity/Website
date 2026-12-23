import type React from "react"
import type { Metadata } from "next"
import { APP_STORE_ID } from "@/lib/app-stores"

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
  itunes: {
    appId: APP_STORE_ID,
  },
}

export default function AttendanceLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return <>{children}</>
}
