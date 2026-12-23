import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import QRCode from "qrcode"
import { Button } from "@/components/ui/button"
import { LegalPage } from "@/components/legal-page"
import { APP_STORE_URL, GOOGLE_PLAY_URL, STORE_URL, storeForUserAgent } from "@/lib/app-stores"
import { config } from "@/lib/config"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLanguageFromCookies()
  return {
    title: getTranslation(lang, "app.title"),
    description: getTranslation(lang, "app.description"),
    alternates: {
      canonical: "/app",
    },
  }
}

/**
 * `gdg-q.com/app`, the one link to share for the member app: a phone goes straight to its store (a temporary
 * redirect, decided on the server from the User-Agent); anything else gets both store links and a QR code of this
 * page to scan with a phone.
 */
export default async function AppPage() {
  const store = storeForUserAgent((await headers()).get("user-agent"))
  if (store) redirect(STORE_URL[store])

  const lang = await getLanguageFromCookies()
  const qr = await QRCode.toString(`${config.thisAppUrl}/app`, { type: "svg", margin: 1 })

  return (
    <LegalPage lang={lang} title={getTranslation(lang, "app.title")}>
      <p>{getTranslation(lang, "app.lead")}</p>
      <div className="flex flex-wrap gap-2.5">
        <Button asChild size="lg"><a href={APP_STORE_URL}>{getTranslation(lang, "app.appStore")}</a></Button>
        <Button asChild size="lg" variant="outline"><a href={GOOGLE_PLAY_URL}>{getTranslation(lang, "app.googlePlay")}</a></Button>
      </div>
      <div className="flex flex-wrap items-center gap-5 border-t border-line pt-7">
        {/* White in dark mode too: a camera needs dark on light. */}
        <img
          src={`data:image/svg+xml;utf8,${encodeURIComponent(qr)}`}
          alt={getTranslation(lang, "app.qrAlt")}
          width={148}
          height={148}
          className="shrink-0 rounded-2xl bg-white p-1.5 ring-1 ring-line"
        />
        <p className="min-w-0 flex-1 basis-52">{getTranslation(lang, "app.scan")}</p>
      </div>
    </LegalPage>
  )
}
