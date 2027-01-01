"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import "@/lib/i18n-client"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import {
  WalletCardData,
  ProfileSocialLink,
} from "@/lib/wallet-themes"
import { InitialAvatar } from "@/components/leaderboard"
import { NoticeCard } from "@/components/notice-card"
import { RibbonBand } from "@/components/ribbon"
import { SectionHeader } from "@/components/section-header"
import { Button } from "@/components/ui/button"
import { ExternalLink, Github, Globe, Instagram, Linkedin, Mail, MessageSquare, Phone, Send, Twitter, UserX } from "lucide-react"

export default function PublicProfilePage() {
  const params = useParams()
  const uuid = params?.uuid as string
  const { isSignedIn } = useUser()
  const { t } = useTranslation()

  const [card, setCard] = useState<WalletCardData | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch public card data
  useEffect(() => {
    if (!uuid) return

    fetch(`/api/wallet/${uuid}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found")
        return res.json()
      })
      .then((data) => {
        if (data.card) {
          const loadedCard: WalletCardData = {
            ...data.card,
            visibility: {
              showPhone: data.card.visibility?.showPhone ?? false,
              showEmail: data.card.visibility?.showEmail ?? false,
              showAcademic: data.card.visibility?.showAcademic ?? true,
              showBio: data.card.visibility?.showBio ?? true,
            },
            socialLinks: data.card.socialLinks || [],
          }
          setCard(loadedCard)
        }
      })
      .catch((err) => {
        console.error("Error fetching profile:", err)
      })
      .finally(() => setLoading(false))
  }, [uuid])

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "linkedin":
        return <Linkedin className="size-5 text-blue" />
      case "github":
        return <Github className="size-5 text-foreground" />
      case "x":
        return <Twitter className="size-5 text-foreground" />
      case "instagram":
        return <Instagram className="size-5 text-red" />
      case "telegram":
        return <Send className="size-5 text-blue" />
      case "discord":
        return <MessageSquare className="size-5 text-blue" />
      default:
        return <Globe className="size-5 text-green" />
    }
  }

  const getPlatformDefaultName = (platform: string) => {
    switch (platform) {
      case "linkedin":
        return "LinkedIn"
      case "github":
        return "GitHub"
      case "x":
        return t("publicCard.x")
      case "instagram":
        return "Instagram"
      case "telegram":
        return "Telegram"
      case "discord":
        return "Discord"
      default:
        return t("publicCard.website")
    }
  }

  if (loading) {
    return (
      <div className="page" role="status" aria-label={t("publicCard.loading")}>
        <div className="mx-auto max-w-[620px] pt-2 lg:pt-8">
          <div className="flex flex-col items-center overflow-hidden rounded-4xl bg-card pb-8 shadow-card">
            <RibbonBand />
            <span className="-mt-5 size-24 animate-pulse rounded-full bg-surface-3" />
            <span className="mt-6 h-8 w-52 animate-pulse rounded-full bg-surface-3" />
            <span className="mt-4 h-5 w-72 max-w-[80%] animate-pulse rounded-full bg-surface-2" />
          </div>
        </div>
      </div>
    )
  }

  if (!card) {
    return (
      <div className="page pt-8">
        <div className="mx-auto max-w-[620px]">
          <NoticeCard
            as="h1"
            icon={UserX}
            title={t("publicCard.missingTitle")}
            text={t("publicCard.missingText")}
            action={<Button asChild><Link href="/wallet">{t("publicCard.createCard")}</Link></Button>}
          />
        </div>
      </div>
    )
  }

  // Visibility flags
  const showPhone = Boolean(card.visibility?.showPhone && card.phone)
  const showEmail = Boolean(card.visibility?.showEmail && card.email)
  const showAcademic = card.visibility?.showAcademic !== false && (card.institution || card.major)
  const showBio = Boolean(card.visibility?.showBio !== false && card.bio)

  const links = card.socialLinks || []
  const contacts = [
    showEmail && card.email ? { icon: Mail, label: t("cardEditor.email"), value: card.email, href: `mailto:${card.email}` } : null,
    showPhone && card.phone
      ? { icon: Phone, label: t("publicCard.whatsapp"), value: `${card.countryCode || "+966"} ${card.phone.replace(/^0/, "")}`, href: `https://wa.me/966${card.phone.replace(/^0/, "")}` }
      : null,
  ].filter((contact) => contact !== null)

  return (
    <div className="page">
      <div className="mx-auto flex max-w-[620px] flex-col gap-10 pt-2 lg:pt-8">
        <header className="overflow-hidden rounded-4xl bg-card pb-8 text-center shadow-card">
          <RibbonBand />
          <InitialAvatar name={card.fullName} seed={card.fullName.length} className="mx-auto -mt-5 size-24 text-[40px] shadow-[0_0_0_7px_var(--card)]" />
          <h1 className="mt-4 px-5 text-3xl leading-tight font-black wrap-break-word text-foreground lg:text-4xl"><bdi>{card.fullName}</bdi></h1>
          {showAcademic ? (
            <p className="mt-1.5 px-5 text-[17px] leading-7">
              {/* The college stands in for a missing major, so the two can be the same. */}
              {[...new Set([card.institution || t("publicCard.university"), card.major, card.studyYearOrLevel])].filter(Boolean).join(t("publicCard.comma"))}
            </p>
          ) : null}
          {showBio ? <p className="mx-auto mt-4 max-w-[46ch] px-5 text-[17px] leading-7.5 whitespace-pre-line text-foreground"><bdi>{card.bio}</bdi></p> : null}
        </header>

        {contacts.length ? (
          <section>
            <SectionHeader title={t("publicCard.contact")} />
            <ul className="overflow-hidden rounded-4xl bg-card shadow-card">
              {contacts.map(({ icon: Icon, label, value, href }) => (
                <LinkRow key={href} href={href} icon={<Icon className="size-5 text-blue" />} title={label} detail={value} />
              ))}
            </ul>
          </section>
        ) : null}

        <section>
          <SectionHeader title={t("publicCard.links")} />
          {links.length ? (
            <ul className="overflow-hidden rounded-4xl bg-card shadow-card">
              {links.map((link) => (
                <LinkRow
                  key={link.id}
                  href={link.url.startsWith("http") ? link.url : `https://${link.url}`}
                  icon={getPlatformIcon(link.platform)}
                  title={link.label || getPlatformDefaultName(link.platform)}
                  detail={link.url}
                />
              ))}
            </ul>
          ) : (
            <p>{t("publicCard.noLinks")}</p>
          )}
        </section>

        <div className="flex flex-col items-center gap-4 text-center">
          <p>{t("publicCard.official")}</p>
          <Button asChild size="lg" variant={isSignedIn ? "outline" : "default"}>
            {isSignedIn ? <Link href="/p/editor">{t("publicCard.edit")}</Link> : <Link href="/wallet">{t("publicCard.join")}</Link>}
          </Button>
        </div>
      </div>
    </div>
  )
}

function LinkRow({ href, icon, title, detail }: { href: string; icon: React.ReactNode; title: string; detail: string }) {
  return (
    <li className="border-t border-line first:border-t-0">
      <a
        href={href}
        {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        className="flex min-h-18 items-center gap-3.5 px-5 py-3 outline-none transition-colors hover:bg-surface-2 focus-visible:bg-surface-2"
      >
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-surface-2">{icon}</span>
        <span className="min-w-0 flex-1">
          <b className="block leading-6 text-foreground"><bdi>{title}</bdi></b>
          <span dir="ltr" className="block truncate rtl:text-right text-[15px] leading-6">{detail}</span>
        </span>
        <ExternalLink className="size-4.5 shrink-0 text-ink-3" aria-hidden="true" />
      </a>
    </li>
  )
}
