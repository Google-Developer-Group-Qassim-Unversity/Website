import type React from "react"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { isRTL, type Language } from "@/lib/i18n"

/** The frame of the text pages (privacy, terms, support): a title, an optional "last updated" line, and the text in one card. */
export function LegalPage({ lang, title, subtitle, children }: { lang: Language; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div dir={isRTL(lang) ? "rtl" : "ltr"} lang={lang} className="page">
      <div className="mx-auto max-w-[820px]">
        <PageHeader heading={title} subHeading={subtitle} />
        <div className="flex flex-col gap-8 rounded-4xl bg-card px-5 py-7 text-[17px] leading-8 text-ink-2 shadow-card lg:gap-10 lg:px-10 lg:py-10 [&_strong]:text-foreground">
          {children}
        </div>
      </div>
    </div>
  )
}

/** One titled part of a text page. */
export function LegalSection({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="mb-2 text-[22px] leading-8 font-extrabold text-foreground">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  )
}

/** A bulleted list that follows the text direction. */
export function LegalList({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc ps-5 space-y-1">{children}</ul>
}

/** A link inside the text: an internal page, a mailto or an outside site (opened in a new tab). */
export function LegalLink({ href, children }: { href: string; children: React.ReactNode }) {
  const className = "font-bold text-blue underline-offset-4 hover:underline"
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    )
  }
  const external = href.startsWith("http")
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      dir={href.startsWith("mailto:") ? "ltr" : undefined}
    >
      {children}
    </a>
  )
}
