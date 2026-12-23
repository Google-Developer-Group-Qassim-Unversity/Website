import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { Download } from "lucide-react"
import QRCode from "qrcode"
import { Button } from "@/components/ui/button"
import { RibbonBand } from "@/components/ribbon"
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
  const t = (key: string) => getTranslation(lang, key)
  const qr = await QRCode.toString(`${config.thisAppUrl}/app`, { type: "svg", margin: 0 })

  return (
    <div className="page pt-2 lg:pt-10">
      <section className="mx-auto max-w-[960px] overflow-hidden rounded-4xl bg-[var(--feature)]">
        <RibbonBand />
        <div className="dark contents text-ink-2">
          <div className="flex flex-wrap items-center gap-x-14 gap-y-8 px-6 pt-4 pb-8 lg:flex-nowrap lg:px-14 lg:pb-14">
            <div className="min-w-0 flex-1 basis-72">
              <h1 className="text-[38px] leading-tight font-black text-balance text-foreground lg:text-[56px]">{t("app.title")}</h1>
              <p className="mt-3 mb-7 max-w-[40ch] text-lg leading-8">{t("app.lead")}</p>
              <div className="flex flex-wrap gap-2.5">
                <Button asChild size="lg"><a href={APP_STORE_URL}><Download />App Store</a></Button>
                <Button asChild size="lg" variant="secondary" className="bg-surface-3 hover:bg-surface-3/80"><a href={GOOGLE_PLAY_URL}><Download />Google Play</a></Button>
              </div>
            </div>
            <div className="w-56 max-md:hidden">
              <img src={`data:image/svg+xml;utf8,${encodeURIComponent(qr)}`} alt={t("app.qrAlt")} width={224} height={224} className="rounded-[28px] bg-white p-5" />
              <p className="mt-3.5 text-center">{t("app.scan")}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
