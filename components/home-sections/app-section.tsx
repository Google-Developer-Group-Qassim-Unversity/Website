import { Download } from "lucide-react"
import QRCode from "qrcode"
import { RibbonBand } from "@/components/ribbon"
import { Button } from "@/components/ui/button"
import { APP_STORE_URL, GOOGLE_PLAY_URL } from "@/lib/app-stores"
import { config } from "@/lib/config"
import { getTranslation } from "@/lib/server-i18n"
import type { Language } from "@/lib/translations"

/** The app, on the one dark card of the page. The code is for people reading on a computer. */
export async function AppSection({ lang }: { lang: Language }) {
  const t = (key: string) => getTranslation(lang, key)
  const qr = await QRCode.toString(new URL("/app", config.thisAppUrl).href, { type: "svg", margin: 0 })

  return (
    <section className="flex flex-col justify-between overflow-hidden rounded-4xl bg-[var(--feature)]">
      <div className="dark contents text-ink-2">
        <RibbonBand />
        <div className="flex items-end gap-7 p-6 pt-3 lg:p-10 lg:pt-2">
          <div className="min-w-0 flex-1">
            <h2 className="text-[26px] leading-9 font-extrabold text-foreground lg:text-[32px] lg:leading-11">{t("home.app.title")}</h2>
            <p className="mt-1.5 mb-5 max-w-[34ch] text-[17px] leading-7">{t("home.app.text")}</p>
            <div className="flex flex-wrap gap-2">
              <Button asChild className="max-[380px]:px-4"><a href={APP_STORE_URL}><Download />App Store</a></Button>
              <Button asChild variant="secondary" className="bg-surface-3 hover:bg-surface-3/80 max-[380px]:px-4"><a href={GOOGLE_PLAY_URL}><Download />Google Play</a></Button>
            </div>
          </div>
          <img src={`data:image/svg+xml;utf8,${encodeURIComponent(qr)}`} alt={t("app.qrAlt")} width={140} height={140} className="shrink-0 rounded-[20px] bg-white p-3.5 max-lg:hidden" />
        </div>
      </div>
    </section>
  )
}
