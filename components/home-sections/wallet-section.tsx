"use client"

import Link from "next/link"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { Button } from "@/components/ui/button"
import { WalletCard } from "@/components/wallet/wallet-card"
import { useWalletCard } from "@/hooks/use-wallet-card"
import { PLACEHOLDER_WALLET_CARD } from "@/lib/wallet-themes"

/** The membership card. A signed-in member sees their own. */
export function WalletSection() {
  const { t } = useTranslation()
  const { cardData } = useWalletCard()

  return (
    <section className="grid items-center justify-items-center gap-6 rounded-4xl bg-card px-6 py-7 shadow-card md:grid-cols-[minmax(0,1fr)_auto] md:p-9">
      <div className="max-md:order-2 max-md:w-full">
        <h2 className="text-[26px] leading-9 font-extrabold text-balance text-foreground xl:text-[32px] xl:leading-11">{t("wallet.section.title")}</h2>
        <p className="mt-1.5 mb-5 text-[17px] leading-7">{t("wallet.section.subtitle")} {t("wallet.section.feature.walletApp")}.</p>
        <Button asChild variant="tonal" className="max-md:w-full">
          <Link href="/wallet">{t(cardData ? "wallet.section.cta.view" : "wallet.section.cta")}</Link>
        </Button>
      </div>
      <div className="w-50 ltr:rotate-4 rtl:-rotate-4 lg:w-54">
        <WalletCard data={cardData ?? PLACEHOLDER_WALLET_CARD} />
      </div>
    </section>
  )
}
