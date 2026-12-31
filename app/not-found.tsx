import Link from "next/link"
import { Ribbon } from "@/components/ribbon"
import { Button } from "@/components/ui/button"
import { getLanguageFromCookies, getTranslation } from "@/lib/server-i18n"

export default async function NotFound() {
  const lang = await getLanguageFromCookies()
  const t = (key: string) => getTranslation(lang, key)

  return (
    <div className="overflow-hidden">
      <div className="page relative isolate flex flex-col items-center pt-56 text-center lg:pt-72">
        <Ribbon
          fullBleed
          box={[1700, 300]}
          stroke={32}
          d="M 1780 110 C 1600 60, 1420 40, 1240 110 C 1120 156, 1010 170, 930 110 C 880 72, 820 72, 760 120 C 690 176, 600 210, 500 184 C 400 156, 400 50, 484 54 C 574 60, 550 190, 420 190 C 250 190, 140 70, -80 120"
          className="absolute top-8 left-1/2 -z-10 -ml-[300px] w-[1100px] max-w-none lg:-ml-[850px] lg:w-[1700px]"
        />
        <h1 className="text-[38px] leading-tight font-black text-foreground lg:text-6xl">{t("notFound.pageTitle")}</h1>
        <p className="mt-2 max-w-[48ch] text-[17px] leading-7">{t("notFound.pageDescription")}</p>
        <Button asChild size="lg" className="mt-6"><Link href="/">{t("notFound.backHome")}</Link></Button>
      </div>
    </div>
  )
}
