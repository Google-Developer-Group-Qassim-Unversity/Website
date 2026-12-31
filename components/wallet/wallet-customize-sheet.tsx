"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import { useAuth } from "@clerk/nextjs"
import { toast } from "sonner"
import { Check, Loader2 } from "lucide-react"
import { WALLET_THEMES, WalletCardData } from "@/lib/wallet-themes"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet"

interface WalletCustomizeSheetProps {
  isOpen: boolean
  onClose: () => void
  data: WalletCardData
  onSaved: (patch: Partial<WalletCardData>) => void
}

const ALL_THEMES = Object.values(WALLET_THEMES)

export function WalletCustomizeSheet({ isOpen, onClose, data, onSaved }: WalletCustomizeSheetProps) {
  const { getToken } = useAuth()
  const { t, i18n } = useTranslation()
  const [name, setName] = useState(data.fullName)
  const [themeId, setThemeId] = useState(data.themeId)
  const [isSaving, setIsSaving] = useState(false)
  // The gold admin card is assigned server-side from the member's real role -
  // only admins are offered it here (the backend also refuses it otherwise).
  const pickableThemes = data.isAdmin ? ALL_THEMES : ALL_THEMES.filter((theme) => !theme.isAdmin)

  useEffect(() => {
    if (isOpen) {
      setName(data.fullName)
      setThemeId(data.themeId)
    }
  }, [isOpen, data.fullName, data.themeId])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const token = await getToken()
      const res = await fetch("/api/wallet/me", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          custom_name: name.trim() || undefined,
          theme_id: themeId,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || t("wallet.saveFailed"))
      }

      onSaved({ fullName: name.trim() || data.fullName, themeId })
      toast.success(t("wallet.saved"))
      onClose()
    } catch (err: any) {
      toast.error(err.message || t("wallet.saveFailed"))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="bottom"
        className="mx-auto max-w-lg gap-5 rounded-t-4xl border-0 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        dir={i18n.dir()}
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        <SheetHeader className="text-start">
          <SheetTitle className="text-xl font-extrabold">{t("wallet.sheetTitle")}</SheetTitle>
          <SheetDescription>{t("wallet.sheetText")}</SheetDescription>
        </SheetHeader>

        <div className="px-4 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="card-name" className="text-[15px] font-bold">{t("wallet.cardName")}</Label>
            <Input
              id="card-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("wallet.cardNamePlaceholder")}
              dir="auto"
            />
            <p className="text-sm leading-6">
              {t("wallet.cardNameHint")}
            </p>
          </div>

          <div className="space-y-2">
            <Label className="text-[15px] font-bold">{t("wallet.cardColour")}</Label>
            <div className="grid grid-cols-2 gap-2.5">
              {pickableThemes.map((theme) => {
                const isSelected = themeId === theme.id
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setThemeId(theme.id)}
                    aria-pressed={isSelected}
                    className={cn("flex min-h-14 cursor-pointer items-center gap-2.5 rounded-2xl bg-card px-3 text-start ring-1 ring-line-strong ring-inset outline-none transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-ring", isSelected && "bg-blue-soft ring-2 ring-blue")}
                  >
                    <div
                      className="flex size-7 rounded-full items-center justify-center shrink-0"
                      style={{ backgroundColor: theme.swatchHex }}
                    >
                      {isSelected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                    </div>
                    <span className="text-[15px] font-bold text-foreground">{i18n.language === "ar" ? theme.nameAr : theme.name}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <SheetFooter>
          <Button
            onClick={handleSave}
            disabled={isSaving || !name.trim()}
            size="lg"
            className="w-full"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            <span>{t("wallet.save")}</span>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
