import Image from "next/image"
import Link from "next/link"
import { Smartphone } from "lucide-react"
import { Ribbon } from "@/components/ribbon"
import { Button } from "@/components/ui/button"
import { getTranslation } from "@/lib/server-i18n"
import type { Language } from "@/lib/translations"
import { cn } from "@/lib/utils"

function Spark({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={cn("absolute max-lg:hidden", className)}>
      <path d="M12 0c1.2 7.2 4.8 10.8 12 12-7.2 1.2-10.8 4.8-12 12-1.2-7.2-4.8-10.8-12-12C7.2 10.8 10.8 7.2 12 0Z" />
    </svg>
  )
}

/** The club's name in the biggest type on the site, the ribbon running behind its mascot. */
export function HeroSection({ lang, hasEvents }: { lang: Language; hasEvents: boolean }) {
  const t = (key: string) => getTranslation(lang, key)
  return (
    <section className="relative">
      <Ribbon
        fullBleed
        box={[1800, 640]}
        stroke={38}
        d="M 1880 470 C 1740 560, 1500 556, 1290 536 C 1090 516, 950 540, 850 450 C 770 378, 740 250, 610 220 C 500 196, 420 270, 440 350 C 462 436, 590 430, 600 326 C 610 210, 440 130, 290 190 C 150 246, 90 330, -80 300"
        className="absolute -top-12.5 left-1/2 -z-10 h-160 w-[1800px] max-w-none -translate-x-1/2 max-md:-top-60 md:max-lg:-top-28 max-[1000px]:rtl:-translate-x-[59.5%] max-[1000px]:ltr:-translate-x-[40.5%]"
      />
      <div className="page grid grid-cols-[minmax(0,1fr)_112px] items-center gap-x-4 pt-2 md:gap-x-5 md:min-h-112 md:grid-cols-[1.45fr_1fr] md:pt-3">
        {/* On a phone the mascot stands beside the lead, so the next event is on the first screen. */}
        <div className="max-md:contents">
          <h1 className="max-md:col-span-2 max-md:pt-1 text-[min(11.2vw,44px)] leading-[1.18] font-black text-foreground ltr:text-[min(9.6vw,40px)] ltr:tracking-tight md:text-[clamp(44px,5.9vw,82px)]! md:leading-[1.14]">
            <span className="block whitespace-nowrap">{t("hero.titleTop")}</span>
            <span className="block whitespace-nowrap">{t("hero.titleBottom")}</span>
          </h1>
          <p className="mt-3 mb-4 max-w-[46ch] self-start text-[17px] leading-7 text-ink-2 md:mt-3.5 md:mb-6.5 md:text-xl md:leading-8">{t("hero.lead")}</p>
          <div className="flex flex-wrap gap-2.5 max-md:order-1 max-md:col-span-2">
            <Button asChild size="lg" className="max-[380px]:px-4.5">
              <Link href="/events">{t(hasEvents ? "hero.events" : "hero.pastEvents")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="max-[380px]:px-4.5">
              <Link href="/app"><Smartphone />{t("hero.app")}</Link>
            </Button>
          </div>
        </div>
        <div className="relative justify-self-center max-md:mb-4">
          <Image src="/mascot-reading.webp" alt="" width={533} height={640} priority sizes="(max-width: 767px) 112px, 310px" className="h-auto w-28 md:w-58 lg:w-77.5 dark:[filter:drop-shadow(1.5px_0_0_#E8EAED)_drop-shadow(-1.5px_0_0_#E8EAED)_drop-shadow(0_1.5px_0_#E8EAED)_drop-shadow(0_-1.5px_0_#E8EAED)]" />
          <Spark className="-start-[16%] top-[4%] size-8.5 text-[#F9AB00]" />
          <Spark className="-end-[14%] top-[30%] size-5 text-[#F28B82]" />
          <span aria-hidden="true" className="absolute -start-[18%] bottom-[22%] size-3.5 rounded-full bg-[#4285F4] max-lg:hidden" />
          <span aria-hidden="true" className="absolute end-[2%] top-[2%] size-2.5 rounded-full bg-[#34A853] max-lg:hidden" />
        </div>
      </div>
    </section>
  )
}
