"use client"

import Link from "next/link"
import { useTranslation } from "react-i18next"
import "../lib/i18n-client"
import { Github, Linkedin, Twitter } from "lucide-react"
import { useProjectsEnabled } from "@/components/providers/projects-provider"
import { ThemeSwitch } from "@/components/theme-switch"
import { GdgLogo } from "@/components/gdg-logo"
import { CLUB_EMAIL_HREF } from "@/lib/club-contact"

const columns = [
  {
    titleKey: "footer.site.title",
    links: [
      { href: "/events", labelKey: "nav.events" },
      { href: "/projects", labelKey: "nav.projects" },
      { href: "/leaderboard", labelKey: "nav.leaderboard" },
      { href: "/magazines", labelKey: "nav.magazines" },
      { href: "/club-structure", labelKey: "nav.structure" },
      { href: "/how", labelKey: "nav.howItWorks" },
    ],
  },
  {
    titleKey: "footer.follow.title",
    links: [
      { href: "https://x.com/gdg_qu?s=20", labelKey: "footer.social.twitter" },
      { href: "https://x.com/hashtag/GDG_QU?src=hashtag_click", labelKey: "footer.social.hashtag" },
      { href: "https://www.instagram.com/gdg_qu", labelKey: "footer.social.instagram" },
      { href: "https://www.tiktok.com/@gdg.qu", labelKey: "footer.social.tiktok" },
      { href: "https://t.me/+2UZ1nUuGh29iYjM0", labelKey: "footer.social.telegram" },
      { href: "https://discord.com/invite/FqX2uWJX", labelKey: "footer.social.discord" },
      { href: "https://gdg.community.dev/gdg-on-campus-qassim-university-al-mulida-saudi-arabia/", labelKey: "footer.social.gdgSite" },
    ],
  },
  {
    titleKey: "footer.help.title",
    links: [
      { href: "https://forms.gle/yFwt3DZKpgzuUiQE7", labelKey: "footer.social.joinUs" },
      { href: CLUB_EMAIL_HREF, labelKey: "footer.social.email" },
      { href: "https://forms.gle/awLLhKQn4mpxWyGN9", labelKey: "feedback.card.title" },
      { href: "/support", labelKey: "footer.support" },
      { href: "/privacy", labelKey: "footer.privacy" },
      { href: "/terms", labelKey: "footer.terms" },
    ],
  },
]

const developers = [
  {
    name: "Albrrak773",
    links: [
      { label: "X", icon: Twitter, href: "https://x.com/albrrak773" },
      { label: "GitHub", icon: Github, href: "https://github.com/albrrak773" },
    ],
  },
  {
    name: "Ibrahim Alsukaiti",
    links: [
      { label: "X", icon: Twitter, href: "https://x.com/ibrr__q" },
      { label: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com/in/ibrahim-alsukaiti-a055a92a5?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=ios_app" },
      { label: "GitHub", icon: Github, href: "https://github.com/ENG-Sukaiti" },
    ],
  },
  {
    name: "Ali Alsabir",
    links: [
      { label: "X", icon: Twitter, href: "https://x.com/sbr_xi" },
      { label: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com/in/ali-s-424630221/" },
      { label: "GitHub", icon: Github, href: "https://github.com/Ctrl-X1" },
    ],
  },
]

const LINK_CLASS = "inline-flex min-h-9 pointer-coarse:min-h-11 pointer-coarse:w-full items-center text-[15px] text-ink-2 transition-colors hover:text-blue"

export function Footer() {
  const { t } = useTranslation()
  const projects = useProjectsEnabled()

  return (
    <footer className="mt-16 border-t border-line pt-10 pb-8 lg:mt-26">
      <div className="page">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-8">
          <div className="max-lg:col-span-2">
            <GdgLogo height={32} />
            <p className="mt-3 max-w-[40ch] text-[15px] leading-7 text-ink-2">{t("footer.about.description")}</p>
            <div className="mt-6"><ThemeSwitch /></div>
          </div>
          {/* Phones: two columns, and the last list runs across both so no half is left empty. */}
          {columns.map(({ titleKey, links }) => (
            <div key={titleKey} className="max-lg:last:col-span-2">
              <h2 className="mb-2 text-[15px] font-bold text-foreground">{t(titleKey)}</h2>
              <ul className={titleKey === "footer.help.title" ? "max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-6" : undefined}>
                {links.filter(({ href }) => projects || href !== "/projects").map(({ href, labelKey }) => (
                  <li key={href}>
                    {href.startsWith("/") ? (
                      <Link href={href} className={LINK_CLASS}>{t(labelKey)}</Link>
                    ) : (
                      <a href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>{t(labelKey)}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-x-5 gap-y-1 border-t border-line pt-5 text-sm text-ink-3 lg:flex lg:flex-wrap lg:items-center">
          <span className="max-lg:mb-1">{t("footer.developers.builtWith")}</span>
          {developers.map(({ name, links }) => (
            <span key={name} className="flex items-center max-lg:justify-between">
              <bdi className="me-1 font-bold text-ink-2">{name}</bdi>
              <span className="flex items-center">
                {links.map(({ label, icon: Icon, href }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${name}, ${label}`}
                    className="grid size-9 pointer-coarse:size-11 place-items-center rounded-full transition-colors hover:bg-surface-2 hover:text-foreground"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </span>
            </span>
          ))}
          <span className="max-lg:mt-4 max-lg:border-t max-lg:border-line max-lg:pt-4 lg:ms-auto">{t("footer.copyright")}</span>
        </div>
      </div>
    </footer>
  )
}
