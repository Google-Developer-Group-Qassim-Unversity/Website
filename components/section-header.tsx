import Link from "next/link"
import { ChevronRight } from "lucide-react"

/** A section's name, and a link to all of it when the section shows a part. */
export function SectionHeader({ title, link, children }: { title: React.ReactNode; link?: { href: string; label: string; prefetch?: false }; children?: React.ReactNode }) {
  return (
    <div className="mb-3.5 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mb-5.5">
      <h2 className="me-auto text-[22px] leading-8 font-extrabold text-foreground ltr:tracking-tight lg:text-[30px] lg:leading-10">{title}</h2>
      {children}
      {link ? (
        <Link href={link.href} prefetch={link.prefetch} className="inline-flex min-h-11 items-center gap-1 text-[15px] font-bold whitespace-nowrap text-blue underline-offset-4 hover:underline">
          {link.label}
          <ChevronRight className="size-4 rtl:-scale-x-100" strokeWidth={2.4} />
        </Link>
      ) : null}
    </div>
  )
}
