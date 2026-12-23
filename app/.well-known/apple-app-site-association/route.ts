import { NextResponse } from "next/server"
import { buildAppleAppSiteAssociation } from "@/lib/universal-links"

export const dynamic = "force-static"

export function GET() {
  return NextResponse.json(buildAppleAppSiteAssociation(), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  })
}
