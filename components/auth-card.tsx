import type React from 'react'
import { RibbonBand } from '@/components/ribbon'

/** The frame of the sign-in, password and sign-up pages: the ribbon, what this step is, then its form. */
export function AuthCard({ title, description, email, children }: { title: string; description?: string; /** The account this step is about. */ email?: string; children: React.ReactNode }) {
  return (
    <div className="page flex justify-center pt-2 lg:pt-10">
      <div className="w-full max-w-[460px] overflow-hidden rounded-4xl bg-card shadow-card">
        <RibbonBand />
        <div className="px-5 pt-4 pb-7 sm:px-9 sm:pb-9">
          <h1 className="text-[28px] leading-tight font-black text-balance text-foreground sm:text-[32px]">{title}</h1>
          {description ? <p className="mt-2 leading-7">{description}</p> : null}
          {email ? <p className="mt-1 font-bold wrap-break-word text-foreground"><bdi dir="ltr">{email}</bdi></p> : null}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}
