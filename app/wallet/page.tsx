"use client"

import { useState } from "react"
import Link from "next/link"
import { WalletCardData, PLACEHOLDER_WALLET_CARD } from "@/lib/wallet-themes"
import { WalletCard } from "@/components/wallet/wallet-card"
import { WalletCustomizeSheet } from "@/components/wallet/wallet-customize-sheet"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Settings2 } from "lucide-react"
import { useCurrentUrl } from "@/hooks/use-current-url"
import { useWalletCard } from "@/hooks/use-wallet-card"
import { withRedirectParam } from "@/lib/redirect-config"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const walletButton =
  "flex h-14 max-sm:h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-5 text-base font-bold outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"

export default function WalletPage() {
  const currentUrl = useCurrentUrl()
  const { isLoaded, isSignedIn, isRegistered, cardData, setCardData, getToken } = useWalletCard()
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false)
  const [isGeneratingApple, setIsGeneratingApple] = useState(false)
  const [isGeneratingGoogle, setIsGeneratingGoogle] = useState(false)

  // The card always renders, real or placeholder - a signed-out visitor sees
  // exactly what they'd get, not a login wall standing in for it.
  const displayCard: WalletCardData = cardData ?? PLACEHOLDER_WALLET_CARD
  const canActivate = Boolean(cardData)
  const showSignInPrompt = isLoaded && !isSignedIn
  const showRegisterPrompt = isLoaded && isSignedIn && !isRegistered

  const handleAppleWallet = async () => {
    if (!cardData) return
    setIsGeneratingApple(true)
    try {
      const token = await getToken()
      const res = await fetch("/api/wallet/pass", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(cardData),
      })

      if (!res.ok) throw new Error("فشل توقيع بطاقة آبل من الخادم")

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)

      if (isIOS) {
        window.location.href = url
      } else {
        const a = document.createElement("a")
        a.href = url
        a.download = `GDG-${(cardData.fullName || "Pass").replace(/\s+/g, "_")}.pkpass`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        setTimeout(() => URL.revokeObjectURL(url), 5000)
      }
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ أثناء تجهيز بطاقة آبل")
    } finally {
      setIsGeneratingApple(false)
    }
  }

  const handleGoogleWallet = async () => {
    if (!cardData) return
    setIsGeneratingGoogle(true)
    try {
      const token = await getToken()
      const res = await fetch("/api/wallet/google-pass", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(cardData),
      })

      if (!res.ok) {
        const errorPayload = await res.json().catch(() => null)
        throw new Error(errorPayload?.detail || errorPayload?.error || "فشل إنشاء بطاقة Google Wallet")
      }

      const result = await res.json()
      if (result.saveUrl) {
        window.location.href = result.saveUrl
      }
    } catch (err: any) {
      toast.error(err.message || "حدث خطأ أثناء إنشاء بطاقة Google Wallet")
    } finally {
      setIsGeneratingGoogle(false)
    }
  }

  const prompt = showSignInPrompt
    ? { text: "سجّل دخولك بحساب عضويتك عشان تفعّل بطاقتك وتضيفها لمحفظة جوالك.", href: withRedirectParam("/sign-in", currentUrl), label: "تسجيل الدخول" }
    : showRegisterPrompt
      ? { text: "عشان تصدر بطاقتك الرقمية، لازم تكمل تسجيلك في النادي.", href: "/onboarding", label: "أكمل بياناتك" }
      : null

  return (
    <div className="page" dir="rtl" lang="ar">
      <div className="mx-auto grid max-w-[960px] items-center gap-x-16 lg:grid-cols-[1fr_380px] lg:pt-14">
        <div className="lg:col-start-1 lg:self-end">
          <PageHeader heading="بطاقة عضويتك" subHeading="احملها في جوالك وسجّل حضورك في فعاليات النادي بمسحة وحدة." />
        </div>

        <div className="mb-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mb-0 max-lg:mx-auto max-lg:w-full max-lg:max-w-[clamp(230px,31svh,280px)] md:max-lg:max-w-[280px]">
          <WalletCard data={displayCard} />
        </div>

        <div className="mx-auto flex w-full max-w-[380px] flex-col gap-2.5 lg:col-start-1 lg:mx-0 lg:self-start">
          {prompt ? (
            <div className="mb-2 rounded-3xl bg-card p-5 shadow-card">
              <p className="mb-4">{prompt.text}</p>
              <Button asChild size="lg" className="w-full"><Link href={prompt.href}>{prompt.label}</Link></Button>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleAppleWallet}
            disabled={!canActivate || isGeneratingApple}
            className={cn(walletButton, "bg-black text-white hover:bg-black/80 dark:ring-1 dark:ring-line-strong")}
          >
            <svg className="size-6 fill-current" viewBox="0 0 170 170" aria-hidden="true">
              <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.67-7.81-11.96-14.34-5.77-8.79-10.45-19.16-14.04-31.1-3.6-11.94-5.4-23.08-5.4-33.43 0-14.01 3.51-25.75 10.53-35.22 7.02-9.47 15.93-14.28 26.74-14.42 5.01 0 10.42 1.34 16.23 4.02 5.81 2.68 9.69 4.07 11.64 4.17 1.48 0 5.63-1.48 12.46-4.43 6.83-2.95 12.56-4.27 17.18-3.96 12.74.85 22.78 5.79 30.12 14.81-11.09 6.74-16.51 15.86-16.27 27.35.24 8.94 3.73 16.48 10.47 22.61 6.74 6.13 14.85 9.68 24.32 10.65-2.09 6.35-4.56 12.87-7.41 19.56zM119.22 31.84c0-7.39 2.68-14.4 8.04-21.03 5.36-6.63 11.96-10.57 19.8-11.81.24 1.13.36 2.12.36 2.97 0 7.39-2.73 14.36-8.19 20.91-5.46 6.55-12.18 10.42-20.16 11.6-.25-1.02-.37-1.9-.37-2.64z" />
            </svg>
            <span dir="ltr">Add to Apple Wallet</span>
          </button>
          <button
            type="button"
            onClick={handleGoogleWallet}
            disabled={!canActivate || isGeneratingGoogle}
            className={cn(walletButton, "border border-line-strong bg-card text-foreground hover:bg-surface-2")}
          >
            <svg className="size-5" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span dir="ltr">Add to Google Wallet</span>
          </button>
          {canActivate ? (
            <Button type="button" variant="ghost" size="lg" onClick={() => setIsCustomizeOpen(true)}>
              <Settings2 />
              تخصيص الاسم واللون
            </Button>
          ) : null}
        </div>
      </div>

      {cardData && (
        <WalletCustomizeSheet
          isOpen={isCustomizeOpen}
          onClose={() => setIsCustomizeOpen(false)}
          data={cardData}
          onSaved={(patch) => setCardData((prev) => (prev ? { ...prev, ...patch } : prev))}
        />
      )}
    </div>
  )
}
